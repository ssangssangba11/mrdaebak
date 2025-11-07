import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";

// ✅ [수정] 
// MenuAndServe.js 파일에서 인스턴스(default)와 데이터(named)를 가져옵니다.
// (경로는 실제 파일 위치에 맞게 조절하세요. 예: './service/MenuAndServe.js')
import menuAndServeInstance, { _menuDataCatalog } from '../../components/MenuAndServe.js';

export default function OrderPage() {
  const navigate = useNavigate();
  const [selectedMenu, setSelectedMenu] = useState(null);
  const [options, setOptions] = useState({});
  const [servingStyleId, setServingStyleId] = useState("");
  const [cart, setCart] = useState([]);
  const [showPurchase, setShowPurchase] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);

  const menuSets = menuAndServeInstance.getMenus();
  const servingStyles = menuAndServeInstance.getServices();

  const itemPriceLookup = useMemo(() => {
    const lookup = {};
    Object.values(_menuDataCatalog).forEach((set) => {
      set.items.forEach((item) => {
        if (!lookup[item.id]) {
          lookup[item.id] = { name: item.name, price: item.price };
        }
      });
    });
    return lookup;
  }, []);

  const closeModal = () => {
    setSelectedMenu(null);
    setOptions({});
    setServingStyleId("");
    setEditingIndex(null);
  };

  const selectMenu = (menu) => {
    let filteredItems = menu.items;
    if (menu.id === "dnnr_french") {
      filteredItems = menu.items.filter((it) => !it.name.includes("와인"));
    }

    const optionMap = {};
    menu.items.forEach((it) => {
      optionMap[it.id] = menu.id === "dnnr_french" && it.name.includes("와인") ? 0 : it.defaultQuantity;
    });

    setSelectedMenu({ ...menu, items: filteredItems });
    setOptions(optionMap);
    setServingStyleId("");
    setEditingIndex(null);
  };

  const handleOptionChange = (id, delta) => {
    setOptions((prev) => {
      const newVal = Math.max(0, (prev[id] || 0) + delta);
      return { ...prev, [id]: newVal };
    });
  };

  const handleServingSelect = (style) => {
    setServingStyleId(style.id);
  };

  const addToCart = () => {
    if (!selectedMenu || !servingStyleId) return alert("메뉴와 서빙 스타일을 선택해주세요.");

    const cartItem = {
      menuId: selectedMenu.id,
      servingStyleId: servingStyleId,
      options: options,
    };

    if (editingIndex !== null) {
      setCart((prevCart) =>
        prevCart.map((item, idx) => (idx === editingIndex ? cartItem : item))
      );
    } else {
      setCart([...cart, cartItem]);
    }

    closeModal();
  };

  const handleDeleteFromCart = (indexToDelete) => {
    if (window.confirm("이 세트를 삭제하시겠습니까?")) {
      setCart((prevCart) => prevCart.filter((_, idx) => idx !== indexToDelete));
    }
  };

  // ================================================================
  // ✅ [수정 1] handleEditItem
  // ================================================================
  const handleEditItem = (indexToEdit) => {
    const itemToEdit = cart[indexToEdit];
    if (!itemToEdit) return;

    // 1. 원본 메뉴 데이터 가져오기
    const menuData = menuAndServeInstance.get(itemToEdit.menuId);

    // 2. '프렌치 디너' 예외 처리를 다시 적용하여 모달에 표시할 아이템 필터링
    let filteredItems = menuData.items;

    // ✅ [수정] menuData.id -> itemToEdit.menuId
    if (itemToEdit.menuId === "dnnr_french") {
      filteredItems = menuData.items.filter((it) => !it.name.includes("와인"));
    }
    const menuDataForModal = { ...menuData, items: filteredItems };

    // 3. 모달 상태 설정
    setSelectedMenu(menuDataForModal);
    setOptions(itemToEdit.options);
    setServingStyleId(itemToEdit.servingStyleId);
    setEditingIndex(indexToEdit);

    // 4. 장바구니 끄고 모달 켜기
    setShowPurchase(false);
  };

  // ================================================================
  // ✅ [수정 2] PurchasePage
  // ================================================================
// ================================================================
  // ✅ PurchasePage (장바구니)
  // ================================================================
  const PurchasePage = () => {
    let grandTotal = 0;

    // ✅ [신규] 구매 페이지(/purchase)로 이동하며 cart 데이터를 state에 담아 전달하는 핸들러
    const handleNavigateToPurchase = () => {
      navigate("/purchase", { state: { cartData: cart } });
    };

    return (
      <div style={{ padding: "20px" }}>
        <button onClick={() => setShowPurchase(false)}>뒤로가기</button>
        <h2>구매 페이지 (장바구니)</h2>
        <ul style={{ listStyle: "none", padding: 0 }}>
          {cart.map((item, idx) => {
            const menuData = menuAndServeInstance.get(item.menuId);
            const serviceData = menuAndServeInstance.get(item.servingStyleId);

            if (!menuData || !serviceData) return <li key={idx}>잘못된 상품입니다.</li>;

            let setTotalPrice = 0;

            const menuItemsList = Object.entries(item.options).map(([id, qty]) => {
              if (qty === 0) return null;
              const itemInfo = itemPriceLookup[id] || { name: id, price: 0 };
              const itemTotal = itemInfo.price * qty;
              setTotalPrice += itemTotal;
              return (
                <li key={id}>
                  {itemInfo.name}: {itemInfo.price.toLocaleString()}원 x {qty} ={" "}
                  {itemTotal.toLocaleString()}원
                </li>
              );
            });

            const isFrenchDinner = item.menuId === "dnnr_french";
            const serviceItemsList = serviceData.items.map((serviceItem) => {
              const isWineGlass = ["svc_plastic_wine_glass", "svc_glass_wine_glass"].includes(
                serviceItem.id
              );
              const qty = isFrenchDinner && isWineGlass ? 0 : serviceItem.defaultQuantity;
              if (qty === 0) return null;
              const itemInfo = itemPriceLookup[serviceItem.id] || { name: serviceItem.id, price: 0 };
              const itemTotal = itemInfo.price * qty;
              setTotalPrice += itemTotal;
              return (
                <li key={serviceItem.id}>
                  {itemInfo.name}: {itemInfo.price.toLocaleString()}원 x {qty} ={" "}
                  {itemTotal.toLocaleString()}원
                </li>
              );
            });

            grandTotal += setTotalPrice;

            return (
              <li key={idx} style={{ border: "1px solid #ccc", padding: "15px", marginBottom: "15px", borderRadius: "8px" }}>
                <h3 style={{ margin: 0 }}>
                  {menuData.name} | {serviceData.name}
                </h3>
                <ul style={{ fontSize: "14px", color: "#333" }}>
                  {menuItemsList}
                  {serviceItemsList}
                </ul>
                <h4 style={{ textAlign: "right" }}>
                  세트 합계: {setTotalPrice.toLocaleString()}원
                </h4>
                <div style={{ textAlign: "right", marginTop: "10px", gap: "5px", display: "flex", justifyContent: "flex-end" }}>
                  <button onClick={() => handleEditItem(idx)} style={{ padding: "5px 10px" }}>
                    수정
                  </button>
                  <button onClick={() => handleDeleteFromCart(idx)} style={{ padding: "5px 10px", background: "#fee", color: "#d00", border: "1px solid #fcc" }}>
                    삭제
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
        <hr />
        <h2 style={{ textAlign: "right" }}>
          총 주문 금액: {grandTotal.toLocaleString()}원
        </h2>
        
        {/* ✅ [수정] onClick 이벤트를 handleNavigateToPurchase 핸들러로 변경 */}
        <button 
          onClick={handleNavigateToPurchase} 
          style={{ width: "100%", padding: "10px", fontSize: "16px" }}
        >
          구매
        </button>
      </div>
    );
  };

  if (showPurchase) return <PurchasePage />;

  return (
    <div style={{ padding: "20px" }}>
      <h1>주문 페이지</h1>

      {/* 메뉴 목록 */}
      <div style={{ display: "flex", gap: "20px" }}>
        {menuSets.map((menu) => (
          <button key={menu.id} onClick={() => selectMenu(menu)} style={{ padding: "20px" }}>
            <img src={menu.img} alt={menu.name} width="150" />
            <h3>{menu.name}</h3>
            <p>{menu.price.toLocaleString()}원</p>
          </button>
        ))}
      </div>

      {/* 옵션 모달 */}
      {selectedMenu && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
          onClick={closeModal}
        >
          <div
            style={{
              background: "#fff",
              padding: "20px",
              borderRadius: "10px",
              width: "600px",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2>{selectedMenu.name}</h2>

            {/* 메뉴 옵션 UI */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "10px",
                marginBottom: "20px",
                padding: "10px",
                border: "1px solid #f0f0f0",
                borderRadius: "5px",
              }}
            >
              {selectedMenu.items.map((item) => (
                <div
                  key={item.id}
                  style={{
                    border: "1px solid #ddd",
                    padding: "10px",
                    borderRadius: "5px",
                    minWidth: "120px",
                    textAlign: "center",
                    flex: 1,
                  }}
                >
                  <p style={{ margin: "0 0 5px 0", fontSize: "14px", fontWeight: "bold" }}>
                    {item.name}
                  </p>
                  <button onClick={() => handleOptionChange(item.id, -1)}>-</button>
                  <span style={{ margin: "0 10px" }}>{options[item.id]}</span>
                  <button onClick={() => handleOptionChange(item.id, 1)}>+</button>
                </div>
              ))}
            </div>


            {/* 서빙 스타일 UI */}
            <div>
              <h4>서빙 스타일 선택</h4>
              <div style={{ display: "flex", gap: "10px", justifyContent: "space-around" }}>
                {servingStyles.map((style) => {
                  const filteredItems =
                    selectedMenu.id === "dnnr_french"
                      ? style.items.filter(
                          (item) =>
                            !["svc_plastic_wine_glass", "svc_glass_wine_glass"].includes(item.id)
                        )
                      : style.items;

                  const displayItems = filteredItems.map((item) => ({
                    ...item,
                    defaultQuantity:
                      selectedMenu.id === "dnnr_french" &&
                      ["svc_plastic_wine_glass", "svc_glass_wine_glass"].includes(item.id)
                        ? 0
                        : item.defaultQuantity,
                  }));

                  return (
                    <div
                      key={style.id}
                      style={{
                        marginBottom: "20px",
                        border: "1px solid #eee",
                        padding: "10px",
                        borderRadius: "5px",
                        flex: 1,
                        background: servingStyleId === style.id ? "#f0f8ff" : "#fff",
                      }}
                    >
                      <label style={{ display: "block", fontWeight: "bold", cursor: "pointer" }}>
                        <input
                          type="radio"
                          name="serving"
                          checked={servingStyleId === style.id}
                          onChange={() => handleServingSelect(style)}
                        />
                        {style.name} (₩{style.price})
                      </label>
                      <div style={{ marginLeft: "20px", marginTop: "5px" }}>
                        <div style={{ color: "#666", marginBottom: "5px", fontSize: "12px" }}>
                          {style.exam}
                        </div>
                        <ul style={{ listStyle: "none", padding: 0, fontSize: "12px" }}>
                          {displayItems.map((item) => (
                            <li key={item.id}>
                              {item.name} × {item.defaultQuantity}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 버튼 */}
            <button onClick={addToCart} style={{ marginTop: "20px", padding: "10px 15px", fontSize: "16px" }}>
              {editingIndex !== null ? "수정 완료" : "장바구니에 담기"}
            </button>
            <button onClick={closeModal} style={{ marginTop: "20px", marginLeft: "10px", padding: "10px 15px", background: "#eee" }}>
              취소
            </button>
          </div>
        </div>
      )}

      {/* 하단 바 */}
      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          width: "100%",
          background: "#eee",
          padding: "10px",
          textAlign: "center",
        }}
      >
        <button onClick={() => setShowPurchase(true)}>🛒 장바구니 ({cart.length})</button>
      </div>
    </div>
  );
}


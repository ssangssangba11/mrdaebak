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

    // ✅ [수정] '추가' 및 '수정' 로직 통합 (중복 코드 제거)
  // addToCart (수정된 부분)
  const addToCart = () => {
    // 수정모드인지 여부에 따라 검사 조건을 다르게 함
    if (editingIndex === null) {
      // 추가 모드: selectedMenu와 servingStyleId 둘 다 필요
      if (!selectedMenu || !servingStyleId) return alert("메뉴와 서빙 스타일을 선택해주세요.");
    } else {
      // 수정 모드: servingStyleId는 필수, selectedMenu가 없어도 기존 cart의 menuId를 사용할 수 있음
      if (!servingStyleId) return alert("서빙 스타일을 선택해주세요.");
    }

    // fallback: selectedMenu?.id 가 없으면 (수정 모드에서) 기존 카트 항목의 menuId를 사용
    const menuIdFallback = editingIndex !== null ? cart[editingIndex]?.menuId : undefined;
    const menuId = selectedMenu?.id ?? menuIdFallback;

    // 메뉴 id가 그래도 없다면 에러 처리
    if (!menuId) {
      console.error("addToCart: 유효한 menuId가 없습니다. selectedMenu, editingIndex, cart:", selectedMenu, editingIndex, cart);
      return alert("메뉴 정보를 찾을 수 없습니다. 다시 시도해주세요.");
    }

    const cartItem = {
      menuId: menuId,
      servingStyleId: servingStyleId,
      options: options,
    };

    if (editingIndex !== null) {
      // '수정' 모드일 때
      setCart((prevCart) => {
        const newCart = prevCart.map((item, idx) => (idx === editingIndex ? cartItem : item));
        return newCart;
      });
      // 수정 모드에서 완료되면 editingIndex 리셋
      setEditingIndex(null);
    } else {
      // '추가' 모드일 때
      setCart((prevCart) => {
        const newCart = [...prevCart, cartItem];
        return newCart;
      });
    }

    console.log("=== addToCart ===");
    console.log("selectedMenu.id:", selectedMenu?.id);
    console.log("servingStyleId:", servingStyleId);
    console.log("editingIndex:", editingIndex);

    closeModal();
  };

//   const addToCart = () => {
//     if (!selectedMenu || !servingStyleId) return alert("메뉴와 서빙 스타일을 선택해주세요.");

//     const cartItem = {
//       menuId: selectedMenu.id,
//       servingStyleId: servingStyleId,
//       options: options,
//     };

//     if (editingIndex !== null) {
//       // '수정' 모드일 때 (이 블록 하나만 남깁니다)
//       setCart((prevCart) => {
//         const newCart = prevCart.map((item, idx) => 
//           (idx === editingIndex ? cartItem : item)
//         );
//         return newCart;
//       });

//     } else {
//       // '추가' 모드일 때 (이 블록 하나만 남깁니다)
//       setCart((prevCart) => {
//         const newCart = [...prevCart, cartItem];
//         return newCart;
//       });
//     }

//     console.log("=== addToCart ===");
//     console.log("selectedMenu.id:", selectedMenu?.id);
//     console.log("servingStyleId:", servingStyleId);
//     console.log("editingIndex:", editingIndex);
//     closeModal();
//   };
  // const addToCart = () => {
  //   if (!selectedMenu || !servingStyleId) return alert("메뉴와 서빙 스타일을 선택해주세요.");

  //   const cartItem = {
  //     menuId: selectedMenu.id,
  //     servingStyleId: servingStyleId,
  //     options: options,
  //   };

  //   if (editingIndex !== null) {
  //     setCart((prevCart) =>
  //       prevCart.map((item, idx) => (idx === editingIndex ? cartItem : item))
  //     );
  //   } else {
  //     setCart([...cart, cartItem]);
  //   }

  //   closeModal();
  // };

  const handleDeleteFromCart = (indexToDelete) => {
    if (window.confirm("이 세트를 삭제하시겠습니까?")) {
      setCart((prevCart) => prevCart.filter((_, idx) => idx !== indexToDelete));
    }
  };

  // ================================================================
  // ✅ [수정 1] handleEditItem
  // ================================================================
  // handleEditItem (수정된 부분)
  const handleEditItem = (indexToEdit) => {
    const itemToEdit = cart[indexToEdit];
    if (!itemToEdit) return;

    // 1. 원본 메뉴 데이터 가져오기
    const menuData = menuAndServeInstance.get(itemToEdit.menuId);

    // 메뉴 데이터가 없으면 경고를 찍고, 최소한 id가 있는 플레이스홀더를 만들어 둡니다.
    // 이렇게 하면 selectedMenu.id가 undefined가 되어 생기는 문제를 방지할 수 있습니다.
    if (!menuData) {
      console.warn("handleEditItem: 메뉴 데이터를 찾지 못했습니다. menuId:", itemToEdit.menuId);
      const placeholderMenu = {
        id: itemToEdit.menuId,
        name: itemToEdit.menuId || "알 수 없는 메뉴",
        type: "menu",
        price: 0,
        img: "",
        items: [],
      };

      setSelectedMenu(placeholderMenu);
      setOptions(itemToEdit.options || {});
      setServingStyleId(itemToEdit.servingStyleId || "");
      setEditingIndex(indexToEdit);
      setShowPurchase(false);
      return;
    }

    // 2. '프렌치 디너' 예외 처리를 다시 적용하여 모달에 표시할 아이템 필터링
    let filteredItems = menuData.items;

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

  // const handleEditItem = (indexToEdit) => {
  //   const itemToEdit = cart[indexToEdit];
  //   if (!itemToEdit) return;

  //   // 1. 원본 메뉴 데이터 가져오기
  //   const menuData = menuAndServeInstance.get(itemToEdit.menuId);

  //   // 2. '프렌치 디너' 예외 처리를 다시 적용하여 모달에 표시할 아이템 필터링
  //   let filteredItems = menuData.items;

  //   // ✅ [수정] menuData.id -> itemToEdit.menuId
  //   if (itemToEdit.menuId === "dnnr_french") {
  //     filteredItems = menuData.items.filter((it) => !it.name.includes("와인"));
  //   }
  //   const menuDataForModal = { ...menuData, items: filteredItems };

  //   // 3. 모달 상태 설정
  //   setSelectedMenu(menuDataForModal);
  //   setOptions(itemToEdit.options);
  //   setServingStyleId(itemToEdit.servingStyleId);
  //   setEditingIndex(indexToEdit);

  //   // 4. 장바구니 끄고 모달 켜기
  //   setShowPurchase(false);
  // };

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
            console.log("=== cart item ===", item);
            console.log("menuData:", menuAndServeInstance.get(item.menuId));
            console.log("serviceData:", menuAndServeInstance.get(item.servingStyleId));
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


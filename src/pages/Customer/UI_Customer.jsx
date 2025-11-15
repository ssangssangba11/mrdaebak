// CustomerUI.jsx (신규 파일)
// import NowOrder from './NowOrder';
// import PastOrder from './PastOrder';
import React, { useState, useMemo, useEffect, useRef } from "react";
import { useLocation, useNavigate } from 'react-router-dom';
import { supabase } from "../../Server";
import menuAndServeInstance, { _menuDataCatalog } from '../../components/MenuAndServe.js';
import { QuickMenuOption, PastOrderLogic, CustomerOrderTask } from "./Platform.js";
import { OrderService } from "../DB/OrderedDB.jsx"
import { v4 as uuidv4 } from 'uuid'; 


// ✅ [수정] 
// MenuAndServe.js 파일에서 인스턴스(default)와 데이터(named)를 가져옵니다.
// (경로는 실제 파일 위치에 맞게 조절하세요. 예: './service/MenuAndServe.js')
export function CustomerUI() {
  const navigate = useNavigate();

  return (
    <div>
      <h1>고객님 환영합니다.</h1>
      <nav>
        {/* '/neworder' 경로는 OrderAct를 보여줌 */}
        <button onClick={() => navigate('/new_order')}>새 주문하기</button>
        {/* '/profile' 경로는 Profile을 보여줌 */}
        <button onClick={() => navigate('/#')}>내 프로필</button>
      </nav>

      <hr />

      {/* 대시보드 요소들은 항상 보임 */}
      <section>
        <h2>실시간 주문 현황</h2>
        <NowOrder/>
      </section>
      <section>
        <h2>지난 주문 내역</h2>
        <PastOrder/>
      </section>
    </div>
  );
}

////////////////////////////////////////////////////////////
// import React, { useState, useMemo } from "react";
// import { useNavigate } from "react-router-dom";
// import menuAndServeInstance, { _menuDataCatalog } from '../../components/MenuAndServe.js';
// // ✅ [수정] 
// // MenuAndServe.js 파일에서 인스턴스(default)와 데이터(named)를 가져옵니다.
// // (경로는 실제 파일 위치에 맞게 조절하세요. 예: './service/MenuAndServe.js')

export function OrderAct() {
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

/////////////////////////////////////////////////////
// import React, { useState, useMemo } from 'react';
// import { useLocation, useNavigate } from 'react-router-dom';
// import menuAndServeInstance, { _menuDataCatalog } from '../../components/MenuAndServe.js';

/**
 * 장바구니 내용을 확인하고 구매를 진행하는 페이지 컴포넌트
 */
export function SetOption() {
  const location = useLocation();
  const navigate = useNavigate();

  // ================================================================
  // 1. 데이터 및 상태 관리 (Hooks)
  // ================================================================

  // OrderAct에서 navigate state로 전달받은 장바구니 데이터
  const cart = location.state?.cartData || [];
  
  // ✅ isBuyTrue: 결제 성공 여부 (요청사항)
  const [isBuyTrue, setIsBuyTrue] = useState(false);

  // ✅ DeliveryInfo 컴포넌트에서 받아올 기본 배송 정보 (현재 Mock 데이터)
  // const defaultDeliveryInfo = useDeliveryInfo(); // 추후 DeliveryInfo 컴포넌트/훅에서 받아올 부분
  const defaultDeliveryInfo = {
    address: "서울시 강남구 테헤란로 123 (기본 배송지)",
    name: "김젬마 (기본 수령인)",
    creditCard: "1234-5678-****-**** (기본 카드)",
  };

  // ✅ 사용자가 새로 입력하는 배송 정보
  const [newDeliveryInfo, setNewDeliveryInfo] = useState({
    address: "",
    name: "",
    creditCard: ""
  });
  
  // ✅ [주소, 이름, 신용카드] 별로 'default'와 'new' 중 무엇을 선택했는지 관리
  const [selectedSource, setSelectedSource] = useState({
    address: "default",
    name: "default",
    creditCard: "default"
  });

  // ================================================================
  // 2. 헬퍼 함수 (데이터 가공)
  // ================================================================

  // ID를 이름/가격으로 변환하기 위한 룩업 테이블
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

  // 메뉴 옵션(ID)을 "이름: 수량" 문자열로 변환
  const renderOptions = (options = {}) => {
    return Object.entries(options)
      .filter(([_, value]) => value > 0)
      .map(([id, value]) => {
        const itemInfo = itemPriceLookup[id] || { name: id };
        return `${itemInfo.name}: ${value}`;
      })
      .join(', ');
  };

  // ================================================================
  // 3. 비즈니스 로직 (핸들러)
  // ================================================================

  // '뒤로 가기' 핸들러
  const handleGoBack = () => {
    navigate(-1); // 이전 페이지(OrderAct)로 돌아가기
  };

  // '신규' 입력란 `onChange` 핸들러
  // '신규' 입력란 `onChange` 핸들러
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (name === 'creditCard') {
      // ✅ [수정] 신용카드 입력 로직
      
      // 1. 숫자 이외의 문자(하이픈 포함)를 모두 제거
      const digits = value.replace(/\D/g, '');
      
      // 2. 16자 이상 입력 방지 (slice로 16자까지만)
      const truncatedDigits = digits.slice(0, 16);

      // 3. 4자리마다 하이픈(-) 자동 추가
      let formatted = '';
      for (let i = 0; i < truncatedDigits.length; i++) {
        // 4번째, 8번째, 12번째 숫자 뒤에 하이픈 추가
        if (i > 0 && i % 4 === 0) {
          formatted += '-';
        }
        formatted += truncatedDigits[i];
      }
      
      // 4. 포맷팅된 값으로 상태 업데이트
      setNewDeliveryInfo(prev => ({
        ...prev,
        [name]: formatted
      }));

    } else {
      // 다른 필드들은 기존 로직대로
      setNewDeliveryInfo(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  // '기본' / '신규' 라디오 버튼 `onChange` 핸들러
  const handleSourceChange = (e) => {
    const { name, value } = e.target;
    setSelectedSource(prev => ({
      ...prev,
      [name]: value
    }));
  };

  /**
   * ✅ [요청사항] 주소 및 신용카드 유효성 검사 함수
   */
  /**
   * ✅ [요청사항] 주소 및 신용카드 유효성 검사 함수
   */
  const checkValidity = (deliveryInfo) => {
    // (간단한 목업 유효성 검사)
    // 1. 주소 확인
    if (!deliveryInfo.address || deliveryInfo.address.trim() === "") {
      alert("주소를 입력해주세요.");
      return false;
    }
    // 2. 이름 확인
    if (!deliveryInfo.name || deliveryInfo.name.trim() === "") {
      alert("받는 사람 이름을 입력해주세요.");
      return false;
    }

    // 3. ✅ [수정] 신용카드 확인 (하이픈(-)을 제거한 길이가 정확히 16자여야 함)
    const cardDigits = deliveryInfo.creditCard ? deliveryInfo.creditCard.replace(/-/g, "") : "";
    if (cardDigits.length !== 16) {
       alert("신용카드 정보는 하이픈(-) 제외 16자리여야 합니다.");
       return false;
    }
    // (추가) 숫자인지도 확인
    if (!/^\d+$/.test(cardDigits)) {
       alert("신용카드는 숫자만 입력해주세요.");
       return false;
    }
    
    // (추후 실제 PG사 연동 등 로직 추가...)
    console.log("유효성 검사 통과:", deliveryInfo);
    return true;
  };

  const go_order_check = (setop, isBuyTrue) => {
    if (!isBuyTrue) {
      // 결제 실패 시 (유효성 검사 실패 등)
      console.error("결제 실패. 주문 페이지로 이동하지 않습니다.");
      return;
    }
    
    console.log("--- 주문 처리 페이지로 데이터 전송 ---");
    console.log(setop);

    // Order.jsx 컴포넌트(경로: /order)로 데이터를 state에 담아 이동
    // (App.js 또는 라우터에 /order 경로와 Order.jsx를 연결해야 합니다)
    navigate("/order", { state: { setop, isBuyTrue } });
  };

  /**
   * ✅ [요청사항] '구매' 버튼 클릭 시 실행되는 메인 핸들러
   */
  const handlePurchase = () => {
    // 1. menu 변수 생성 (요청사항)
    const menu = cart.map(item => {
      // (여기서 cart 데이터를 백엔드가 원하는 포맷으로 가공할 수 있습니다. 
      // 지금은 간단히 이름/수량만 표시)
      const menuData = menuAndServeInstance.get(item.menuId);
      const serviceData = menuAndServeInstance.get(item.servingStyleId);
      return {
        menuName: menuData ? menuData.name : "N/A",
        serviceName: serviceData ? serviceData.name : "N/A",
        options: renderOptions(item.options),
        // rawData: item // 필요시 원본 데이터 포함
      };
    });

    // 2. deliveryInfo 변수 생성 (요청사항)
    // 현재 선택된 소스('default' 또는 'new')를 기반으로 최종 배송 정보 객체 생성
    const deliveryInfo = {
      address: selectedSource.address === 'default' 
        ? defaultDeliveryInfo.address 
        : newDeliveryInfo.address,
      name: selectedSource.name === 'default' 
        ? defaultDeliveryInfo.name 
        : newDeliveryInfo.name,
      creditCard: selectedSource.creditCard === 'default' 
        ? defaultDeliveryInfo.creditCard 
        : newDeliveryInfo.creditCard,
    };

    // 3. setop 변수 생성 (요청사항)
    const setop = {
      menu: menu,
      deliveryInfo: deliveryInfo
    };

    // 4. 유효성 검사 (checkValidity)
    const isValid = checkValidity(deliveryInfo);

    // 5. 결제 및 주문 전송 (go_order_check)
    if (isValid) {
      // ✅ [요청사항] 유효성 통과 시 isBuyTrue를 true로 설정
      setIsBuyTrue(true);
      
      // ✅ [요청사항] go_order_check(setop, isBuyTrue) 실행
      // (주의: setIsBuyTrue는 비동기이므로, true 값을 직접 전달합니다)
      go_order_check(setop, true); 
    } else {
      // 유효성 검사 실패
      setIsBuyTrue(false);
      console.warn("유효성 검사 실패");
    }
  };

  // ================================================================
  // 4. UI 렌더링
  // ================================================================

  // 빈 배열(잘못된 접근)이면 안내 메시지 출력
  if (!Array.isArray(cart) || cart.length === 0) {
    return (
      <div style={{ padding: '20px' }}>
        <button onClick={handleGoBack}>뒤로 가기</button>
        <h2>구매 페이지</h2>
        <p>장바구니가 비어 있습니다. 주문 페이지에서 상품을 담아주세요.</p>
      </div>
    );
  }

  // --- 메인 UI ---
  return (
    <div style={{ padding: '20px' }}>
      <button onClick={handleGoBack}>뒤로 가기</button>
      <h2>구매 페이지</h2>
      
      {/* 1. 주문 목록 */}
      <div style={{ border: '1px solid #eee', padding: '15px', borderRadius: '8px' }}>
        <h3 style={{ marginTop: 0 }}>주문 목록</h3>
        <ul>
          {cart.map((item, idx) => {
            const menuData = menuAndServeInstance.get(item.menuId);
            const serviceData = menuAndServeInstance.get(item.servingStyleId);

            return (
              <li key={idx} style={{ marginBottom: '10px' }}>
                <strong>{menuData ? menuData.name : '알 수 없는 메뉴'}</strong> |{' '}
                {serviceData ? serviceData.name : '알 수 없는 서비스'}
                <br />
                <small style={{ color: '#555' }}>
                  {renderOptions(item.options)}
                </small>
              </li>
            );
          })}
        </ul>
      </div>

      {/* 2. 배달 정보 */}
      <div style={{ marginTop: '20px', border: '1px solid #eee', padding: '15px', borderRadius: '8px' }}>
        <h3 style={{ marginTop: 0 }}>배달 정보</h3>
        
        {/* 받는 사람 */}
        <div style={{ marginBottom: '15px' }}>
          <strong>받는 사람</strong>
          <div>
            <label style={{ cursor: 'pointer' }}>
              <input
                type="radio"
                name="name"
                value="default"
                checked={selectedSource.name === 'default'}
                onChange={handleSourceChange}
              />
              기본: {defaultDeliveryInfo.name}
            </label>
          </div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <label style={{ cursor: 'pointer', flexShrink: 0, marginRight: '5px' }}>
              <input
                type="radio"
                name="name"
                value="new"
                checked={selectedSource.name === 'new'}
                onChange={handleSourceChange}
              />
              신규:
            </label>
            <input
              type="text"
              name="name"
              placeholder="새로운 받는 사람 이름"
              value={newDeliveryInfo.name}
              onChange={handleInputChange}
              disabled={selectedSource.name !== 'new'}
              style={{ width: '100%', padding: '5px' }}
            />
          </div>
        </div>

        {/* 주소 */}
        <div style={{ marginBottom: '15px' }}>
          <strong>주소</strong>
          <div>
            <label style={{ cursor: 'pointer' }}>
              <input
                type="radio"
                name="address"
                value="default"
                checked={selectedSource.address === 'default'}
                onChange={handleSourceChange}
              />
              기본: {defaultDeliveryInfo.address}
            </label>
          </div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <label style={{ cursor: 'pointer', flexShrink: 0, marginRight: '5px' }}>
              <input
                type="radio"
                name="address"
                value="new"
                checked={selectedSource.address === 'new'}
                onChange={handleSourceChange}
              />
              신규:
            </label>
            <input
              type="text"
              name="address"
              placeholder="새로운 주소"
              value={newDeliveryInfo.address}
              onChange={handleInputChange}
              disabled={selectedSource.address !== 'new'}
              style={{ width: '100%', padding: '5px' }}
            />
          </div>
        </div>

        {/* 신용카드 */}
        <div style={{ marginBottom: '15px' }}>
          <strong>신용카드</strong>
          <div>
            <label style={{ cursor: 'pointer' }}>
              <input
                type="radio"
                name="creditCard"
                value="default"
                checked={selectedSource.creditCard === 'default'}
                onChange={handleSourceChange}
              />
              기본: {defaultDeliveryInfo.creditCard}
            </label>
          </div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <label style={{ cursor: 'pointer', flexShrink: 0, marginRight: '5px' }}>
              <input
                type="radio"
                name="creditCard"
                value="new"
                checked={selectedSource.creditCard === 'new'}
                onChange={handleSourceChange}
              />
              신규:
            </label>
            <input
              type="text"
              name="creditCard"
              placeholder="xxxx-xxxx-xxxx-xxxx"
              value={newDeliveryInfo.creditCard}
              onChange={handleInputChange}
              disabled={selectedSource.creditCard !== 'new'}
              style={{ width: '100%', padding: '5px' }}
            />
          </div>
        </div>
      </div>

      {/* 3. 구매 버튼 */}
      <button 
        onClick={handlePurchase} 
        style={{ marginTop: '20px', padding: '10px 20px', width: '100%', fontSize: '18px' }}
      >
        결제 및 구매
      </button>
    </div>
  );
}


/**
 * Home.jsx에 포함될 '과거 주문 내역' UI 컴포넌트
 */
export function PastOrder() {
  const [pastOrders, setPastOrders] = useState([]);
  // ... (isLoading, error, navigate, quickMenu - 기존과 동일) ...
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const quickMenu = useMemo(() => new QuickMenuOption(supabase), []);

  // ✅ [수정] 재매칭을 위한 '이름 -> ID' 룩업 테이블 생성
  // menuNameMap과 optionNameMap을 'nameToIdMap'으로 통합합니다.
  // [가정] _menuDataCatalog에 메뉴, 서비스, 옵션이 모두 포함되어 있다고 가정합니다.
  const nameToIdMap = useMemo(() => {
    // _menuDataCatalog를 인자로 전달
    return PastOrderLogic.buildNameToIdMap(_menuDataCatalog);
  }, []); // _menuDataCatalog가 동적 데이터라면 의존성 배열에 추가해야 함

  useEffect(() => {
    // ... (기존 코드와 동일) ...
    async function loadData() {
      setIsLoading(true);
      const { data, error } = await quickMenu.load_past_ordered();
      if (error) {
        setError(error.message);
      } else {
        setPastOrders(data || []);
      }
      setIsLoading(false);
    }
    loadData();
  }, [quickMenu]); 

  /**
   * '다시 담기' 버튼 클릭 핸들러
   * @param {object} order - 클릭된 과거 주문 객체
   */
  const handleReorderClick = (order) => {
    // 1. ✅ [수정] 통합된 nameToIdMap을 두 인자(menuNameMap, optionNameMap)에 모두 전달
    const setop = quickMenu.get_setoption(
      order,
      nameToIdMap, // menuNameMap
      nameToIdMap  // optionNameMap
    );
    
    // 2. /purchase 페이지로 setop 데이터를 가지고 이동
    quickMenu.go_buy_page(setop, navigate);
  };

  // --- 렌더링 로직 ---
  
  // ... (isLoading, error 렌더링 - 기존과 동일) ...
  if (isLoading) {
    return <div style={pastorder_styles.container}><p style={pastorder_styles.loadingText}>과거 주문 내역 로딩 중...</p></div>;
  }
  if (error) {
    return <div style={pastorder_styles.container}><p style={pastorder_styles.errorText}>오류: {error}</p></div>;
  }
  
  return (
    <div style={pastorder_styles.container}>
      <h3 style={pastorder_styles.title}>최근 주문 내역 (다시 담기)</h3>
      
      {pastOrders.length === 0 ? (
        // ... (기존 코드와 동일) ...
        <p style={pastorder_styles.emptyText}>최근 주문 내역이 없습니다.</p>
      ) : (
        // 주문 내역 리스트
        <div style={pastorder_styles.listContainer}>
          {pastOrders.map(order => (
            <button 
              key={order.order_id} 
              style={pastorder_styles.orderButton}
              onClick={() => handleReorderClick(order)}
              title="이 주문 그대로 다시 담기"
            >
              {/* 1. created_at 표시 */}
              <span style={pastorder_styles.dateText}>
                {new Date(order.created_at).toLocaleString('ko-KR')}
              </span>
              
              {/* 2. ✅ [수정] setop_data.menu 미리보기 */}
              <div style={pastorder_styles.menuPreview}>
                {/* [수정] DB에 저장된 객체( { menu: [...] } )의 menu 배열을 순회합니다.
                */}
                {Array.isArray(order.setop_data.menu) ? (
                   order.setop_data.menu.map((item, index) => (
                    <span key={index} style={pastorder_styles.menuItemText}>
                      {/* 저장된 menuName을 바로 사용 */}
                      {item.menuName || '알 수 없는 메뉴'}
                      {index < order.setop_data.menu.length - 1 ? ', ' : ''}
                    </span>
                   ))
                ) : (
                  <span style={pastorder_styles.menuItemText}>(주문 데이터 미리보기 실패)</span>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ================================================================
// 3. pastorder_Styles (Home.jsx에 포함될 작은 UI 기준)
// ================================================================
// ... (pastorder_styles 객체는 기존 코드와 동일) ...
const pastorder_styles = {
  container: {
    width: '100%',
    // maxWidth: '400px', // (필요시) 홈 화면의 특정 섹션 크기
    margin: '10px 0',
    padding: '15px',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
    fontFamily: 'Arial, sans-serif'
  },
  title: {
    fontSize: '1.1em',
    fontWeight: 'bold',
    color: '#333',
    marginTop: 0,
    marginBottom: '15px',
    borderBottom: '1px solid #eee',
    paddingBottom: '10px'
  },
  listContainer: {
    maxHeight: '300px', // (필요시) 높이 제한 및 스크롤
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  orderButton: {
    display: 'block',
    width: '100%',
    padding: '12px',
    backgroundColor: '#fff',
    border: '1px solid #ddd',
    borderRadius: '6px',
    textAlign: 'left',
    cursor: 'pointer',
    transition: 'background-color 0.2s ease, box-shadow 0.2s ease',
  },
  // orderButton:hover (CSS :hover 사용 권장)
  dateText: {
    display: 'block',
    fontSize: '0.9em',
    fontWeight: 'bold',
    color: '#555',
    marginBottom: '5px'
  },
  menuPreview: {
    fontSize: '0.9em',
    color: '#777',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  menuItemText: {
    // (특별한 스타일 없음)
  },
  loadingText: {
    color: '#888',
    textAlign: 'center',
    padding: '10px 0'
  },
  errorText: {
    color: '#d9534f', // 붉은색
    textAlign: 'center',
    padding: '10px 0'
  },
  emptyText: {
    color: '#888',
    textAlign: 'center',
    padding: '10px 0'
  }
};

function getStatusText(status) {
  switch (status) {
    case "confirmed":
      return "주문 제작 중 (결제 완료)";
    case "shipping":
      return "배송 중";
    case "delivered":
      return "배달 완료";
    case "completed":
      return "수령 완료";
    default:
      return status;
  }
}
// ================================================================
// 3. NowOrder 컴포넌트
// ================================================================
export function NowOrder() {
  const location = useLocation();
  const { setop, isBuyTrue } = location.state || {};
  const localCart = setop?.cart || []; // ✅ navigate에서 온 로컬 주문 데이터

  const [currentOrders, setCurrentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const orderTask = useMemo(() => new CustomerOrderTask(supabase), []);

  useEffect(() => {
    loadOrders();
  }, [orderTask]);

  const loadOrders = async () => {
    setLoading(true);
    const { data, error } = await orderTask.fetchCurrentOrders();
    if (error) setError(error.message);
    else setCurrentOrders(data);
    setLoading(false);
  };

  const handleConfirmReceipt = async (orderId) => {
    const { data: updatedOrder, error } = await orderTask.confirmReceipt(orderId);
    if (error) alert(`수령 확인 실패: ${error.message}`);
    else {
      setCurrentOrders((prev) => prev.filter((o) => o.order_id !== orderId));
      console.log("수령 확인 완료:", updatedOrder);
    }
  };

  // --- 렌더링 영역 ---
  if (loading) return <div style={noworder_ui_styles.container}><p>실시간 주문을 불러오는 중...</p></div>;
  if (error) return <div style={noworder_ui_styles.container}><p style={noworder_ui_styles.errorText}>데이터 로드 오류: {error}</p></div>;

  return (
    <div style={noworder_ui_styles.container}>
      {/* ✅ navigate로 전달된 임시 주문 데이터 */}
      {localCart.length > 0 && (
        <div style={noworder_ui_styles.tempOrderCard}>
          <h3>🛍️ 방금 생성된 주문 (임시 미등록)</h3>
          <ul style={noworder_ui_styles.itemList}>
            {localCart.map((item, idx) => (
              <li key={idx}>
                <strong>{item.menuId}</strong> | {item.servingStyleId}
                <br />
                <small style={{ color: "#666" }}>
                  옵션: {Object.entries(item.options)
                    .map(([k, v]) => `${k}: ${v}`)
                    .join(", ")}
                </small>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* ✅ DB에서 불러온 실시간 주문 목록 */}
      {currentOrders.length === 0 ? (
        <p>현재 배송 중이거나 도착한 주문이 없습니다.</p>
      ) : (
        currentOrders.map((order) => (
          <div key={order.order_id} style={noworder_ui_styles.orderCard}>
            <div style={noworder_ui_styles.orderHeader}>
              <strong>주문 번호: {order.order_id.substring(0, 8)}...</strong>
              <span>({new Date(order.created_at).toLocaleString()})</span>
            </div>

            <p style={noworder_ui_styles.statusText}>
              <strong>주문 상태:</strong> {getStatusText(order.order_status)}
            </p>

            <ul style={noworder_ui_styles.itemList}>
              {Array.isArray(order.setop_data?.menu)
                ? order.setop_data.menu.map((item, i) => (
                    <li key={i}>
                      {item.menuName} | {item.serviceName}
                      <small style={{ color: "#555" }}>
                        {" "}
                        ({item.options})
                      </small>
                    </li>
                  ))
                : <li>메뉴 정보 없음</li>}
            </ul>

            {order.order_status === "delivered" && (
              <button
                style={noworder_ui_styles.confirmButton}
                onClick={() => handleConfirmReceipt(order.order_id)}
              >
                수령 확인
              </button>
            )}
          </div>
        ))
      )}
    </div>
  );
}

// ================================================================
// 4. 스타일 (기존과 동일)
// ================================================================
const noworder_ui_styles = {
  container: {
    fontFamily: 'sans-serif',
    padding: '10px',
  },
  orderCard: {
    border: '1px solid #007bff',
    borderRadius: '8px',
    padding: '16px',
    backgroundColor: '#f4f9ff',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    marginBottom: '15px',
  },
  orderHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.9em',
    color: '#666',
    borderBottom: '1px solid #ddd',
    paddingBottom: '8px',
  },
  statusText: {
    fontSize: '1.2em',
    fontWeight: 'bold',
    color: '#0056b3',
    margin: '12px 0',
  },
  itemList: {
    paddingLeft: '20px',
    fontSize: '0.95em',
  },
  confirmButton: {
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    padding: '10px 15px',
    borderRadius: '5px',
    cursor: 'pointer',
    width: '100%',
    marginTop: '10px',
    fontSize: '1em',
  },
  errorText: {
    color: 'red',
  }
};
/**
 * SetOption에서 받은 주문 정보를 Supabase에 최종 저장하는 컴포넌트
 */
export function Order() {
  const location = useLocation();
  const navigate = useNavigate();

  const { setop, isBuyTrue } = location.state || {};

  const [orderId, setOrderId] = useState(null);
  const [orderStatus, setOrderStatus] = useState('pending'); 
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // ✅ [수정] 
  // StrictMode에서 useEffect가 2번 실행되는 것을 방지하기 위한 플래그
  const hasRun = useRef(false); 
  const orderService = useMemo(() => new OrderService(), []);

  // 컴포넌트 마운트 시 주문 생성 로직 실행
  // --- 3. useEffect 로직 수정 ---
  useEffect(() => {
    // 1. 비정상 접근 차단 (기존과 동일)
    if (!isBuyTrue || !setop) {
      console.error("결제 정보(isBuyTrue) 또는 주문 내역(setop)이 없습니다.");
      setError("잘못된 접근입니다. 주문 페이지로 돌아갑니다.");
      setIsLoading(false);
      setTimeout(() => navigate('/'), 3000);
      return;
    }

    // 2. StrictMode 게이트 (기존과 동일)
    if (hasRun.current) {
      console.warn("useEffect가 두 번째 실행되었습니다. 주문 저장을 건너뜁니다.");
      return; 
    }
    hasRun.current = true;

    // 3. 주문 정보 생성 (기존과 동일)
    const newOrderId = uuidv4();
    const newOrderDate = new Date().toISOString();
    const initialStatus = 'confirmed';

    setOrderId(newOrderId); // UI에 주문번호 우선 표시

    // ✅ [수정] Supabase에 주문 전송 (Async IIFE 방식)
    const saveOrderToDb = async () => {
      try {
        // 3a. 분리된 '클래스'의 '메서드'를 호출합니다.
        const { error: dbError } = await orderService.createOrder(
          newOrderId,
          setop,
          isBuyTrue,
          initialStatus,
          newOrderDate
        );

        // 3b. 클래스가 반환한 '결과(dbError)'를 바탕으로
        //     이 컴포넌트의 '상태(State)'를 업데이트합니다.
        if (dbError) {
          setError(dbError.message);
        } else {
          setOrderStatus(initialStatus); // DB 저장 성공 시, UI 상태 확정
        }

      } catch (e) {
        // (네트워크 오류 등 예외 처리)
        setError(e.message || "주문 저장 중 알 수 없는 오류가 발생했습니다.");
      } finally {
        // 3c. DB 작업의 성공/실패와 관계없이 로딩 상태를 해제합니다.
        setIsLoading(false);
      }
    };
    
    // 4. Async 함수 실행
    saveOrderToDb();

  // ✅ 의존성 배열에 'orderService' 추가
  }, [isBuyTrue, setop, navigate, orderService]);
  // --- 렌더링 --- (이하 동일)

  if (isLoading) {
  // ... (이하 렌더링 코드는 모두 동일) ...
  }
  
  // ...
  
  return (
    <div style={{ padding: '40px', textAlign: 'center' }}>
      <h2>주문이 완료되었습니다!</h2>
      <p>주문해 주셔서 감사합니다.</p>
      <div style={{ background: '#f4f4f4', padding: '15px', borderRadius: '8px', display: 'inline-block' }}>
        <p><strong>주문 번호:</strong> {orderId}</p>
        <p><strong>주문 상태:</strong> {orderStatus}</p>
      </div>
      <br />
      <button
        onClick={() => navigate('/')}
        style={{ marginTop: '20px', marginLeft: '10px' }}
      >
        홈으로 돌아가기
      </button>
    </div>
  );
}


  // const nameToIdMap = useMemo(() => {
  //   const map = new Map();

  //   // 1. _menuDataCatalog의 *Top-Level* (메뉴, 서비스) 순회
  //   Object.entries(_menuDataCatalog).forEach(([id, set]) => {
  //     // 예: "프렌치 디너" -> "dnnr_french"
  //     // 예: "Deluxe" -> "srv_deluxe"
  //     if (set.name && id && !map.has(set.name)) {
  //       map.set(set.name, id);
  //     }
      
  //     // 2. _menuDataCatalog의 *Internal Items* (옵션) 순회
  //     if (set.items && Array.isArray(set.items)) { // 데이터 구조 방어
  //       set.items.forEach((item) => {
  //         // 예: "커피 한 잔" -> "dnn_coffee_cup"
  //         if (item.name && item.id && !map.has(item.name)) {
  //           map.set(item.name, item.id);
  //         }
  //       });
  //     }
  //   });

    // [디버깅 확인용]
    // console.log("Generated nameToIdMap:", map);
    // if (!map.has("프렌치 디너")) {
    //   console.warn("nameToIdMap is missing '프렌치 디너'");
    // }
    // if (!map.has("Deluxe")) {
    //   console.warn("nameToIdMap is missing 'Deluxe'");
    // }
    // if (!map.has("커피 한 잔")) {
    //   console.warn("nameToIdMap is missing '커피 한 잔'");
    // }

  //   return map;
  // }, []); // 컴포넌트 마운트 시 1회만 생성

  // 컴포넌트 마운트 시 과거 주문 로드
// CustomerUI.jsx (신규 파일)
// import NowOrder from './NowOrder';
// import PastOrder from './PastOrder';
import React, { useState, useMemo, useEffect, useRef } from "react";
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { supabase } from "../../Server";
import menuAndServeInstance, { _menuDataCatalog } from '../../components/MenuAndServe.js';
import { QuickMenuOption, PastOrder, CustomerOrderTask, SetOption, OrderAct } from "./Platform.js";
import { OrderService, getStatusText } from "../DB/OrderedDB.jsx"
import { v4 as uuidv4 } from 'uuid'; 
import { useAuth } from "../DB/CustomerDB.jsx";



// ✅ [수정] 
// MenuAndServe.js 파일에서 인스턴스(default)와 데이터(named)를 가져옵니다.
// (경로는 실제 파일 위치에 맞게 조절하세요. 예: './service/MenuAndServe.js')
export function CustomerUI() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div>
      <h1>고객님 환영합니다.</h1>
      <nav>
        {/* '/neworder' 경로는 OrderAct를 보여줌 */}
        <button onClick={() => navigate('/new_order')}>새 주문하기</button>
        {/* 음성인식 주문 버튼 */}
        <button onClick={() => window.location.href = '/voiceOrder/index.html'}>음성인식주문</button>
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
        <ShowPastOrder/>
      </section>
    </div>
  );
}

////////////////////////////////////////////////////////////
/**
 * 주문 페이지 렌더링 및 사용자 상호작용을 담당하는 React 컴포넌트
 */
export function ShowOrderAct() {
  const navigate = useNavigate();

  // ================================================================
  // 1. 상태 관리 (Hooks) - (분리 불가능)
  // ================================================================
  const [selectedMenu, setSelectedMenu] = useState(null);
  const [options, setOptions] = useState({});
  const [servingStyleId, setServingStyleId] = useState("");
  const [cart, setCart] = useState([]);
  const [showPurchase, setShowPurchase] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);

  // ================================================================
  // 2. 데이터 준비 - (로직 위임)
  // ================================================================
  const menuSets = menuAndServeInstance.getMenus();
  const servingStyles = menuAndServeInstance.getServices();

  // ✅ [분리] 룩업 테이블 생성 로직을 OrderAct 클래스에 위임
  const itemPriceLookup = useMemo(() => {
    return OrderAct.buildItemPriceLookup(_menuDataCatalog);
  }, []); // _menuDataCatalog가 동적이라면 의존성 배열에 추가

  // ================================================================
  // 3. 이벤트 핸들러 - (분리 불가능: 상태/훅 의존)
  // ================================================================

  // 모달 닫기 (상태 리셋)
  const closeModal = () => {
    setSelectedMenu(null);
    setOptions({});
    setServingStyleId("");
    setEditingIndex(null);
  };

  // 메뉴 선택
  const selectMenu = (menu) => {
    // ✅ [분리] 메뉴 선택 로직(필터링, 맵 생성)을 클래스에 위임
    const { selectedMenu: preparedMenu, options: preparedOptions } = 
      OrderAct.prepareMenuSelection(menu);

    setSelectedMenu(preparedMenu);
    setOptions(preparedOptions);
    setServingStyleId("");
    setEditingIndex(null);
  };

  // 옵션 수량 변경
  const handleOptionChange = (id, delta) => {
    setOptions((prev) => {
      const newVal = Math.max(0, (prev[id] || 0) + delta);
      return { ...prev, [id]: newVal };
    });
  };

  // 서빙 스타일 선택
  const handleServingSelect = (style) => {
    setServingStyleId(style.id);
  };

  // 장바구니 추가 (또는 수정)
  const addToCart = () => {
    // 유효성 검사
    if (editingIndex === null) {
      if (!selectedMenu || !servingStyleId) return alert("메뉴와 서빙 스타일을 선택해주세요.");
    } else {
      if (!servingStyleId) return alert("서빙 스타일을 선택해주세요.");
    }

    const menuIdFallback = editingIndex !== null ? cart[editingIndex]?.menuId : undefined;
    const menuId = selectedMenu?.id ?? menuIdFallback;
    if (!menuId) return alert("메뉴 정보를 찾을 수 없습니다.");

    const cartItem = {
      menuId: menuId,
      servingStyleId: servingStyleId,
      options: options,
    };

    // ✅ [분리] 장바구니 배열을 업데이트하는 로직을 클래스에 위임
    const newCart = OrderAct.getCartWithAddedItem(cart, cartItem, editingIndex);
    setCart(newCart);

    console.log("=== addToCart ===", cartItem);
    closeModal();
  };

  // 장바구니에서 삭제
  const handleDeleteFromCart = (indexToDelete) => {
    if (window.confirm("이 세트를 삭제하시겠습니까?")) {
      // ✅ [분리] 장바구니 배열을 필터링하는 로직을 클래스에 위임
      const newCart = OrderAct.getCartWithDeletedItem(cart, indexToDelete);
      setCart(newCart);
    }
  };

  // 장바구니 아이템 수정 (모달 열기)
  const handleEditItem = (indexToEdit) => {
    const itemToEdit = cart[indexToEdit];
    if (!itemToEdit) return;

    // ✅ [분리] 수정할 아이템의 상태(메뉴, 옵션, 서빙)를 준비하는 로직을 위임
    const { selectedMenu, options, servingStyleId } = 
      OrderAct.prepareEditState(itemToEdit, menuAndServeInstance);
    
    // 모달 상태 설정
    setSelectedMenu(selectedMenu);
    setOptions(options);
    setServingStyleId(servingStyleId);
    setEditingIndex(indexToEdit);
    
    // 장바구니 끄고 모달 켜기
    setShowPurchase(false);
  };

  // ================================================================
  // 4. 하위 컴포넌트: PurchasePage (장바구니)
  // ================================================================
  const PurchasePage = () => {
    // 구매 페이지(/purchase)로 이동하는 핸들러 (navigate 훅 의존)
    const handleNavigateToPurchase = () => {
      navigate("/purchase", { state: { cartData: cart } });
    };

    // ✅ [분리] 렌더링에 필요한 모든 데이터를 Logic 클래스에서 계산
    const { displayItems, grandTotal } = OrderAct.calculatePurchasePageData(
      cart, 
      menuAndServeInstance, 
      itemPriceLookup
    );

    return (
      <div style={{ padding: "20px" }}>
        <button onClick={() => setShowPurchase(false)}>뒤로가기</button>
        <h2>구매 페이지 (장바구니)</h2>
        <ul style={{ listStyle: "none", padding: 0 }}>
          {/* ✅ [분리] 계산된 데이터를 순회하며 렌더링 (JSX 단순화) */}
          {displayItems.map((item, idx) => {
            if (!item.isValid) {
              return <li key={item.key}>잘못된 상품입니다. (삭제 필요)</li>;
            }

            return (
              <li key={item.key} style={{ border: "1px solid #ccc", padding: "15px", marginBottom: "15px", borderRadius: "8px" }}>
                <h3 style={{ margin: 0 }}>
                  {item.menuName} | {item.serviceName}
                </h3>
                <ul style={{ fontSize: "14px", color: "#333" }}>
                  {/* 메뉴 아이템 렌더링 */}
                  {item.menuItems.map(menuItem => (
                    <li key={menuItem.id}>{menuItem.text}</li>
                  ))}
                  {/* 서비스 아이템 렌더링 */}
                  {item.serviceItems.map(serviceItem => (
                    <li key={serviceItem.id}>{serviceItem.text}</li>
                  ))}
                </ul>
                <h4 style={{ textAlign: "right" }}>
                  세트 합계: {item.setTotal.toLocaleString()}원
                </h4>
                <div style={{ textAlign: "right", marginTop: "10px", gap: "5px", display: "flex", justifyContent: "flex-end" }}>
                  {/* 핸들러는 ShowOrderAct의 것을 그대로 사용 */}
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
        
        <button 
          onClick={handleNavigateToPurchase} 
          style={{ width: "100%", padding: "10px", fontSize: "16px" }}
        >
          구매
        </button>
      </div>
    );
  };

  // ================================================================
  // 5. 메인 렌더링
  // ================================================================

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
            position: "fixed", top: 0, left: 0, width: "100%", height: "100%",
            background: "rgba(0,0,0,0.5)",
            display: "flex", justifyContent: "center", alignItems: "center",
          }}
          onClick={closeModal}
        >
          <div
            style={{
              background: "#fff", padding: "20px", borderRadius: "10px", width: "600px",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2>{selectedMenu.name}</h2>

            {/* 메뉴 옵션 UI */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginBottom: "20px", padding: "10px", border: "1px solid #f0f0f0", borderRadius: "5px" }}>
              {selectedMenu.items.map((item) => (
                <div
                  key={item.id}
                  style={{
                    border: "1px solid #ddd", padding: "10px", borderRadius: "5px",
                    minWidth: "120px", textAlign: "center", flex: 1,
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


            {/* 서빙 스타일 UI (프렌치 디너 와인잔 예외처리 로직) */}
            <div>
              <h4>서빙 스타일 선택</h4>
              <div style={{ display: "flex", gap: "10px", justifyContent: "space-around" }}>
                {servingStyles.map((style) => {
                  // ✅ [분리] 이 렌더링 로직은 데이터가 복잡하게 얽혀있어
                  // 컴포넌트 내부에 두는 것이 더 합리적일 수 있습니다.
                  // (혹은 OrderAct.calculateServingStyleDisplay() 같은
                  // 헬퍼를 만들어 분리할 수도 있습니다.)
                  const isFrenchDinner = selectedMenu.id === "dnnr_french";
                  
                  const displayItems = style.items
                    .map(item => {
                      const isWineGlass = ["svc_plastic_wine_glass", "svc_glass_wine_glass"].includes(item.id);
                      const qty = (isFrenchDinner && isWineGlass) ? 0 : item.defaultQuantity;
                      if (qty === 0) return null;
                      return <li key={item.id}>{item.name} × {qty}</li>;
                    })
                    .filter(Boolean);

                  return (
                    <div
                      key={style.id}
                      style={{
                        marginBottom: "20px", border: "1px solid #eee", padding: "10px",
                        borderRadius: "5px", flex: 1,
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
                          {displayItems}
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
          position: "fixed", bottom: 0, left: 0, width: "100%",
          background: "#eee", padding: "10px", textAlign: "center",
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
/**
 * 구매 페이지 렌더링 및 사용자 상호작용을 담당하는 React 컴포넌트
 */
export function ShowSetOption() {
  const location = useLocation();
  const navigate = useNavigate();

  // ================================================================
  // 1. 데이터 및 상태 관리 (Hooks) - (분리 불가능)
  // ================================================================

  const cart = location.state?.cartData || [];
  
  // (isBuyTrue는 handlePurchase에서만 지역적으로 사용되므로 useState가 불필요해졌습니다.)
  // const [isBuyTrue, setIsBuyTrue] = useState(false); 

  const defaultDeliveryInfo = {
    address: "서울시 강남구 테헤란로 123 (기본 배송지)",
    name: "김젬마 (기본 수령인)",
    creditCard: "1234-5678-****-**** (기본 카드)",
  };

  const [newDeliveryInfo, setNewDeliveryInfo] = useState({
    address: "",
    name: "",
    creditCard: ""
  });
  
  const [selectedSource, setSelectedSource] = useState({
    address: "default",
    name: "default",
    creditCard: "default"
  });

  // ================================================================
  // 2. 헬퍼 함수 (데이터 가공) - (로직 위임)
  // ================================================================

  // ✅ [분리] 룩업 테이블 생성 로직을 SetOption 클래스에 위임
  const itemPriceLookup = useMemo(() => {
    return SetOption.buildItemPriceLookup(_menuDataCatalog);
  }, []); // _menuDataCatalog가 동적이라면 의존성 배열에 추가

  // (renderOptions는 JSX에서 SetOption.renderOptions를 직접 호출)

  // ================================================================
  // 3. 비즈니스 로직 (핸들러) - (분리 불가능: 상태/훅 의존)
  // ================================================================

  // '뒤로 가기' 핸들러 (navigate 훅 의존)
  const handleGoBack = () => {
    navigate(-1);
  };

  // '신규' 입력란 `onChange` 핸들러 (setNewDeliveryInfo 훅 의존)
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (name === 'creditCard') {
      // ✅ [분리] 신용카드 포맷팅 로직을 클래스에 위임
      const formatted = SetOption.formatCreditCard(value);
      setNewDeliveryInfo(prev => ({ ...prev, [name]: formatted }));
    } else {
      // 다른 필드들은 기존 로직대로
      setNewDeliveryInfo(prev => ({ ...prev, [name]: value }));
    }
  };

  // '기본' / '신규' 라디오 버튼 `onChange` 핸들러 (setSelectedSource 훅 의존)
  const handleSourceChange = (e) => {
    const { name, value } = e.target;
    setSelectedSource(prev => ({
      ...prev,
      [name]: value
    }));
  };

  /**
   * '구매' 버튼 클릭 시 실행되는 메인 핸들러
   * (모든 상태(state)와 훅(navigate)에 의존)
   */
  const handlePurchase = () => {
    // ✅ [분리] 1, 2, 3. setop 생성 로직을 클래스에 위임
    const setop = SetOption.buildPurchaseSetop(
      cart,
      selectedSource,
      defaultDeliveryInfo,
      newDeliveryInfo,
      itemPriceLookup,
      menuAndServeInstance
    );

    // ✅ [분리] 4. 유효성 검사 로직을 클래스에 위임
    const isValid = SetOption.checkValidity(setop.deliveryInfo);

    // ✅ [분리] 5. 결제 및 주문 전송 로직을 클래스에 위임
    // (setIsBuyTrue(isValid)가 불필요, isValid를 직접 전달)
    SetOption.go_order_check(navigate, setop, isValid); 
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
                  {/* ✅ [분리] 렌더링 헬퍼를 클래스에서 직접 호출 */}
                  {SetOption.renderOptions(item.options, itemPriceLookup)}
                </small>
              </li>
            );
          })}
        </ul>
      </div>

      {/* 2. 배달 정보 (JSX는 기존과 동일, 핸들러는 위에서 정의) */}
      <div style={{ marginTop: '20px', border: '1px solid #eee', padding: '15px', borderRadius: '8px' }}>
        <h3 style={{ marginTop: 0 }}>배달 정보</h3>
        
        {/* 받는 사람 */}
        <div style={{ marginBottom: '15px' }}>
          <strong>받는 사람</strong>
          {/* ... (기본/신규 라디오 및 입력 필드) ... */}
           <div>
             <label style={{ cursor: 'pointer' }}>
               <input
                 type="radio" name="name" value="default"
                 checked={selectedSource.name === 'default'}
                 onChange={handleSourceChange}
               />
               기본: {defaultDeliveryInfo.name}
             </label>
           </div>
           <div style={{ display: 'flex', alignItems: 'center' }}>
             <label style={{ cursor: 'pointer', flexShrink: 0, marginRight: '5px' }}>
               <input
                 type="radio" name="name" value="new"
                 checked={selectedSource.name === 'new'}
                 onChange={handleSourceChange}
               />
               신규:
             </label>
             <input
               type="text" name="name" placeholder="새로운 받는 사람 이름"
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
          {/* ... (기본/신규 라디오 및 입력 필드) ... */}
           <div>
             <label style={{ cursor: 'pointer' }}>
               <input
                 type="radio" name="address" value="default"
                 checked={selectedSource.address === 'default'}
                 onChange={handleSourceChange}
               />
               기본: {defaultDeliveryInfo.address}
             </label>
           </div>
           <div style={{ display: 'flex', alignItems: 'center' }}>
             <label style={{ cursor: 'pointer', flexShrink: 0, marginRight: '5px' }}>
               <input
                 type="radio" name="address" value="new"
                 checked={selectedSource.address === 'new'}
                 onChange={handleSourceChange}
               />
               신규:
             </label>
             <input
               type="text" name="address" placeholder="새로운 주소"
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
          {/* ... (기본/신규 라디오 및 입력 필드) ... */}
           <div>
             <label style={{ cursor: 'pointer' }}>
               <input
                 type="radio" name="creditCard" value="default"
                 checked={selectedSource.creditCard === 'default'}
                 onChange={handleSourceChange}
               />
               기본: {defaultDeliveryInfo.creditCard}
             </label>
           </div>
           <div style={{ display: 'flex', alignItems: 'center' }}>
             <label style={{ cursor: 'pointer', flexShrink: 0, marginRight: '5px' }}>
               <input
                 type="radio" name="creditCard" value="new"
                 checked={selectedSource.creditCard === 'new'}
                 onChange={handleSourceChange}
               />
               신규:
             </label>
             <input
               type="text" name="creditCard" placeholder="xxxx-xxxx-xxxx-xxxx"
               value={newDeliveryInfo.creditCard}
               onChange={handleInputChange}
               disabled={selectedSource.creditCard !== 'new'}
               style={{ width: '100%', padding: '5px' }}
             />
           </div>
        </div>
      </div>

      {/* 3. 구매 버튼 (핸들러는 위에서 정의) */}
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
export function ShowPastOrder() {
  const [pastOrders, setPastOrders] = useState([]);
  // ... (isLoading, error, navigate, quickMenu - 기존과 동일) ...
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const quickMenu = useMemo(() => new QuickMenuOption(supabase), []);

  // ✅ [수정] 재매칭을 위한 '이름 -> ID' 룩업 테이블 생성
  // menuNameMap과 optionNameMap을 'nameToIdMap'으로 통합합니다.
  // [가정] _menuDataCatalog에 메뉴, 서비스, 옵션이 모두 포함되어 있다고 가정합니다.
  const nameToIdMap = useMemo(() => {
    // _menuDataCatalog를 인자로 전달
    return PastOrder.buildNameToIdMap(_menuDataCatalog);
  }, []); // _menuDataCatalog가 동적 데이터라면 의존성 배열에 추가해야 함

  useEffect(() => {
      async function loadData() {
        // 유저 정보가 없으면 로딩할 필요 없음 (혹은 빈 값 처리)
        if (!user) return; 

        setIsLoading(true);

        // 1. user.id를 인자로 넘겨줍니다.
        const { data, error } = await quickMenu.load_past_ordered(user.id);

        // 2. 변수가 선언된 스코프 안에서 바로 처리합니다.
        if (error) {
          setError(error.message);
        } else {
          setPastOrders(data || []);
        }
        
        setIsLoading(false);
      }

      loadData();
      
      // [중요] user가 로그인/로그아웃 되거나 변경될 때 다시 실행되도록 의존성 배열에 user를 추가해야 합니다.
    }, [quickMenu, user]);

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
    return <div style={showpastorder_styles.container}><p style={showpastorder_styles.loadingText}>과거 주문 내역 로딩 중...</p></div>;
  }
  if (error) {
    return <div style={showpastorder_styles.container}><p style={showpastorder_styles.errorText}>오류: {error}</p></div>;
  }
  
  return (
    <div style={showpastorder_styles.container}>
      <h3 style={showpastorder_styles.title}>최근 주문 내역 (다시 담기)</h3>
      
      {pastOrders.length === 0 ? (
        // ... (기존 코드와 동일) ...
        <p style={showpastorder_styles.emptyText}>최근 주문 내역이 없습니다.</p>
      ) : (
        // 주문 내역 리스트
        <div style={showpastorder_styles.listContainer}>
          {pastOrders.map(order => (
            <button 
              key={order.order_id} 
              style={showpastorder_styles.orderButton}
              onClick={() => handleReorderClick(order)}
              title="이 주문 그대로 다시 담기"
            >
              {/* 1. order_date 표시 */}
              <span style={showpastorder_styles.dateText}>
                {new Date(order.order_date).toLocaleString('ko-KR')}
              </span>
              
              {/* 2. ✅ [수정] setop_data.menu 미리보기 */}
              <div style={showpastorder_styles.menuPreview}>
                {/* [수정] DB에 저장된 객체( { menu: [...] } )의 menu 배열을 순회합니다.
                */}
                {Array.isArray(order.setop_data.menu) ? (
                   order.setop_data.menu.map((item, index) => (
                    <span key={index} style={showpastorder_styles.menuItemText}>
                      {/* 저장된 menuName을 바로 사용 */}
                      {item.menuName || '알 수 없는 메뉴'}
                      {index < order.setop_data.menu.length - 1 ? ', ' : ''}
                    </span>
                   ))
                ) : (
                  <span style={showpastorder_styles.menuItemText}>(주문 데이터 미리보기 실패)</span>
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
// 3. showpastorder_Styles (Home.jsx에 포함될 작은 UI 기준)
// ================================================================
// ... (showpastorder_styles 객체는 기존 코드와 동일) ...
const showpastorder_styles = {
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
// ================================================================
// 3. NowOrder 컴포넌트
// ================================================================
export function NowOrder() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setop, isBuyTrue } = location.state || {};
  const { user } = useAuth();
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
      //수령확인 시 상우님이 만든 리뷰페이지로 라우팅됨.
      navigate(`/review/${orderId}`);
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
              <span>({new Date(order.order_date).toLocaleString()})</span>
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
                onClick={() => handleConfirmReceipt(order.order_id, user.id)}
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
  const { user } = useAuth();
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

    // ✅ [수정 포인트 1] 유저 정보가 로드될 때까지 기다립니다.
    // user가 없으면 여기서 멈추고, 아래 의존성 배열 덕분에 user가 로드되면 다시 실행됩니다.
    if (!user) {
      console.log("유저 정보 로딩 대기 중...");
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
        console.log("주문 저장 시작 (User ID):", user.id); // 디버깅용 로그
        // 3a. 분리된 '클래스'의 '메서드'를 호출합니다.
        const { error: dbError } = await orderService.createOrder(
          newOrderId,
          setop,
          isBuyTrue,
          initialStatus,
          newOrderDate,
          user ? user.id : null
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

export function ReviewPage() {
  const { orderId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [rating, setRating] = useState(5);
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      alert("로그인이 필요합니다.");
      navigate("/auth");
      return;
    }

    try {
      setIsSubmitting(true);

      // 예시: reviews 테이블에 insert
      const { error } = await supabase.from("reviews").insert({
        order_id: orderId,
        id: user.id,
        rating,
        content,
      });

      if (error) {
        console.error(error);
        alert("리뷰 저장 중 오류가 발생했습니다.");
        return;
      }

      alert("리뷰가 등록되었습니다.");
      navigate("/");
    } catch (err) {
      console.error(err);
      alert("알 수 없는 오류가 발생했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ padding: "24px" }}>
      <h1>리뷰 작성 (주문 ID: {orderId})</h1>

      <form onSubmit={handleSubmit}>
        <section style={{ marginBottom: "12px" }}>
          <label>
            평점:
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              style={{ marginLeft: "8px" }}
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        </section>

        <section style={{ marginBottom: "12px" }}>
          <textarea
            rows={4}
            style={{ width: "100%" }}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="리뷰 내용을 적어 주세요."
            required
          />
        </section>

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "등록 중..." : "리뷰 등록"}
        </button>
      </form>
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
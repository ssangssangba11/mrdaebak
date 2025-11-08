import React, { useState, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import menuAndServeInstance, { _menuDataCatalog } from '../../components/MenuAndServe.js';

/**
 * 장바구니 내용을 확인하고 구매를 진행하는 페이지 컴포넌트
 */
export default function SetOption() {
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
  // const handleInputChange = (e) => {
  //   const { name, value } = e.target;
  //   setNewDeliveryInfo(prev => ({
  //     ...prev,
  //     [name]: value
  //   }));
  // };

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
  // const checkValidity = (deliveryInfo) => {
  //   // (간단한 목업 유효성 검사)
  //   // 1. 주소 확인
  //   if (!deliveryInfo.address || deliveryInfo.address.trim() === "") {
  //     alert("주소를 입력해주세요.");
  //     return false;
  //   }
  //   // 2. 이름 확인
  //   if (!deliveryInfo.name || deliveryInfo.name.trim() === "") {
  //     alert("받는 사람 이름을 입력해주세요.");
  //     return false;
  //   }
  //   // 3. 신용카드 확인 (여기서는 16자 이상일 경우만 통과)
  //   if (!deliveryInfo.creditCard || deliveryInfo.creditCard.replace(/-/g, "").length < 16) {
  //      alert("신용카드 정보를 확인해주세요. (16자 이상)");
  //      return false;
  //   }
    
  //   // (추후 실제 PG사 연동 등 로직 추가...)
  //   console.log("유효성 검사 통과:", deliveryInfo);
  //   return true;
  // };
  
  // /**
  //  * ✅ [요청사항] 최종 주문 전송 함수
  //  */
  // const go_order_check = (setop, isBuyTrue) => {
  //   // (이 함수는 실제 백엔드 API로 데이터를 전송하는 역할을 합니다)
  //   console.log("--- 최종 주문 데이터 (setop) ---");
  //   console.log(setop);
  //   console.log("결제 성공 여부:", isBuyTrue);

  //   alert("주문이 성공적으로 완료되었습니다. (콘솔 로그 확인)");
  //   // navigate("/order-complete-page"); // 실제 주문 완료 페이지로 이동
  // };

  /**
   * ✅ [요청사항] 최종 주문 전송 함수
   * (수정: navigate를 통해 Order.jsx로 setop과 isBuyTrue 전달)
   */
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






// // import React, { useMemo } from 'react';
// // import { useLocation, useNavigate } from 'react-router-dom';
// // import menuAndServeInstance, { _menuDataCatalog } from '../../components/MenuAndServe.js';

// // /**
// //  * 장바구니 내용을 확인하고 구매를 진행하는 페이지 컴포넌트
// //  * (✅ 함수형 컴포넌트로 변환)
// //  */
// // export default function SetOption() {
// //   const location = useLocation();
// //   const navigate = useNavigate();

// //   // ✅ [수정] location.state에서 cart 데이터 수신
// //   const cart = location.state?.cartData || [];

// //   // ✅ [신규] ID를 이름/가격으로 변환하기 위한 룩업 테이블
// //   const itemPriceLookup = useMemo(() => {
// //     const lookup = {};
// //     Object.values(_menuDataCatalog).forEach((set) => {
// //       set.items.forEach((item) => {
// //         if (!lookup[item.id]) {
// //           lookup[item.id] = { name: item.name, price: item.price };
// //         }
// //       });
// //     });
// //     return lookup;
// //   }, []);

// //   /**
// //    * ✅ [수정] 옵션 객체를 "이름: 수량" 문자열로 변환
// //    * (ID를 이름으로 변환하는 로직 추가)
// //    */
// //   const renderOptions = (options = {}) => {
// //     return Object.entries(options)
// //       .filter(([_, value]) => value > 0)
// //       .map(([id, value]) => {
// //         const itemInfo = itemPriceLookup[id] || { name: id }; // ID를 이름으로 찾기
// //         return `${itemInfo.name}: ${value}`;
// //       })
// //       .join(', ');
// //   };

// //   // ✅ [수정] '뒤로 가기'는 navigate(-1) 사용
// //   const handleGoBack = () => {
// //     navigate(-1); // 이전 페이지(OrderAct)로 돌아가기
// //   };

// //   // ✅ 빈 배열이면 안내 메시지 출력
// //   if (!Array.isArray(cart) || cart.length === 0) {
// //     return (
// //       <div style={{ padding: '20px' }}>
// //         <button onClick={handleGoBack}>뒤로 가기</button>
// //         <h2>구매 페이지</h2>
// //         <p>장바구니가 비어 있습니다.</p>
// //       </div>
// //     );
// //   }

// //   return (
// //     <div style={{ padding: '20px' }}>
// //       <button onClick={handleGoBack}>뒤로 가기</button>
// //       <h2>구매 페이지</h2>
// //       <h2>주문 목록</h2>
// //       <ul>
// //         {cart.map((item, idx) => {
// //           // ✅ [신규] ID를 기반으로 메뉴/서비스 이름 찾기
// //           const menuData = menuAndServeInstance.get(item.menuId);
// //           const serviceData = menuAndServeInstance.get(item.servingStyleId);

// //           return (
// //             <li key={idx} style={{ marginBottom: '10px' }}>
// //               <strong>{menuData ? menuData.name : '알 수 없는 메뉴'}</strong> |{' '}
// //               {serviceData ? serviceData.name : '알 수 없는 서비스'}
// //               <br />
// //               <small style={{ color: '#555' }}>
// //                 {renderOptions(item.options)}
// //               </small>
// //             </li>
// //           );
// //         })}
// //       </ul>

// //       <div style={{ marginTop: '20px', borderTop: '1px solid #eee', paddingTop: '10px' }}>
// //         아마 디폴트 배달정보 컴포넌트 불러올 곳...
// //       </div>
// //       <div>
// //         <div>받는 사람: 디폴트 불러옴.</div>
// //       </div>
// //       <div>
// //         <div>주소: 디폴트 불러옴.</div>
// //       </div>
// //       <div>
// //         <div>신용카드: 디폴트 불러옴.</div>
// //       </div>

// //       <button style={{ marginTop: '20px', padding: '10px 20px' }}>구매</button>
// //     </div>
// //   );
// // }
// // import React, { Component } from 'react';

// // /**
// //  * 장바구니 내용을 확인하고 구매를 진행하는 페이지 컴포넌트
// //  * (클래스형 컴포넌트 버전)
// //  */
// // export default class SetOption extends Component {
// //   state = {
// //     isBuyTrue: false,
// //   };

// //   /**
// //    * 옵션 객체를 "이름: 수량" 문자열로 변환하는 헬퍼 함수
// //    */
// //   renderOptions(options = {}) {
// //     return Object.entries(options)
// //       .filter(([_, value]) => value > 0)
// //       .map(([key, value]) => `${key}: ${value}`)
// //       .join(', ');
// //   }

// //   render() {
// //     // ✅ cart 기본값을 []로 처리해서 map 호출 시 오류 방지
// //     const { cart = [], setShowPurchase = () => {} } = this.props;

// //     // ✅ 빈 배열이면 안내 메시지 출력
// //     if (!Array.isArray(cart) || cart.length === 0) {
// //       return (
// //         <div style={{ padding: '20px' }}>
// //           <button onClick={() => setShowPurchase(false)}>뒤로 가기</button>
// //           <h2>구매 페이지</h2>
// //           <p>장바구니가 비어 있습니다.</p>
// //         </div>
// //       );
// //     }

// //     return (
// //       <div style={{ padding: '20px' }}>
// //         <button onClick={() => setShowPurchase(false)}>뒤로 가기</button>
// //         <h2>구매 페이지</h2>

// //         <ul>
// //           {cart.map((item, idx) => (
// //             <li key={idx} style={{ marginBottom: '10px' }}>
// //               <strong>{item.menu}</strong> | {item.servingStyle}
// //               <br />
// //               <small style={{ color: '#555' }}>
// //                 {this.renderOptions(item.options)}
// //               </small>
// //             </li>
// //           ))}
// //         </ul>

// //         <div style={{ marginTop: '20px', borderTop: '1px solid #eee', paddingTop: '10px' }}>
// //           아마 디폴트 배달정보 컴포넌트 불러올 곳...
// //         </div>
// //         <div>배달정보 확인하고 수정하기. 신용카드, 주소, 받는사람명</div>

// //         <button style={{ marginTop: '20px', padding: '10px 20px' }}>구매</button>
// //       </div>
// //     );
// //   }
// // }

// // // import React, { Component } from 'react';

// // // /**
// // //  * 장바구니 내용을 확인하고 구매를 진행하는 페이지 컴포넌트
// // //  * (클래스형 컴포넌트 버전)
// // //  *
// // //  * @param {object} props
// // //  * @param {Array} props.cart - 장바구니 항목 배열
// // //  * @param {Function} props.setShowPurchase - (OrderPage의 backToOrder 함수가 연결됨)
// // //  */
// // // export default class SetOption extends Component {
// // //   // 1. state를 constructor 또는 클래스 프로퍼티로 초기화합니다.
// // //   state = {
// // //     isBuyTrue: false,
// // //   };

// // //   /**
// // //    * 옵션 객체를 "이름: 수량" 문자열로 변환하는 헬퍼 함수
// // //    * (클래스 메서드로 변경)
// // //    * @param {object} options - 예: { "steak": 2, "bread": 1 }
// // //    * @returns {string} - 예: "steak: 2, bread: 1"
// // //    */
// // //   renderOptions(options) {
// // //     return Object.entries(options)
// // //       .filter(([key, value]) => value > 0) // 수량이 0보다 큰 항목만
// // //       .map(([key, value]) => `${key}: ${value}`) // 예: "steak: 2"
// // //       .join(', '); // 예: "steak: 2, bread: 1"
// // //   }

// // //   // 2. 모든 JSX는 render() 메서드 안에서 반환되어야 합니다.
// // //   render() {
// // //     // 3. props는 'this.props'를 통해 접근합니다.
// // //     const { cart, setShowPurchase } = this.props;

// // //     return (
// // //       <div style={{ padding: '20px' }}>
// // //         {/* props로 받은 함수를 그대로 호출 (setShowPurchase(false) 실행) */}
// // //         <button onClick={() => setShowPurchase(false)}>뒤로 가기</button>
// // //         <h2>구매 페이지</h2>
// // //         <ul>
// // //           {/* this.props.cart를 사용 */}
// // //           {cart.map((item, idx) => (
// // //             <li key={idx} style={{ marginBottom: '10px' }}>
// // //               <strong>{item.menu}</strong> |{' '}
// // //               {/* OrderPage의 데이터 구조에 맞춰 'item.servingStyle'을 사용 */}
// // //               {item.servingStyle}
// // //               <br />
// // //               <small style={{ color: '#555' }}>
// // //                 {/* 클래스 메서드를 호출하려면 'this.'를 붙여야 함 */}
// // //                 {this.renderOptions(item.options)}
// // //               </small>
// // //             </li>
// // //           ))}
// // //           <div style={{ marginTop: '20px', borderTop: '1px solid #eee', paddingTop: '10px' }}>
// // //             아마 디폴트 배달정보 컴포넌트 불러올 곳...
// // //           </div>
// // //           <div>배달정보 확인하고 수정하기. 신용카드, 주소, 받는사람명</div>
// // //         </ul>
// // //         <button style={{ marginTop: '20px', padding: '10px 20px' }}>구매</button>
// // //       </div>
// // //     );
// // //   }
// // // }

// // // // /** =====================
// // // //    * 구매 페이지 전환
// // // //    * ===================== */
// // // //   const goPurchase = () => {
// // // //     const newCart = menuManager.go_buy_page(); // 내부 showPurchase = true 됨
// // // //     setCart(newCart); // 카트 데이터 동기화
// // // //     setShowPurchase(true); // React 상태도 true로 변경
// // // //   };

// // // //   const backToOrder = () => {
// // // //     menuManager.close_buy_page(); // 내부 showPurchase = false 됨
// // // //     setShowPurchase(false); // React 상태도 false로 변경
// // // //   };

// // // //   /** =====================
// // // //    * 구매 페이지 (Sub-Component)
// // // //    * ===================== */
// // // //   const PurchasePage = () => (
// // // //     <div style={{ padding: "20px" }}>
// // // //       <button onClick={backToOrder}>뒤로가기</button>
// // // //       <h2>구매 페이지</h2>
// // // //       <ul>
// // // //         {cart.map((item, idx) => (
// // // //           <li key={idx}>
// // // //             {item.menu} | {item.servingStyle} | 🥩{item.options.steak} 🍷
// // // //             {item.options.wine} 🍞{item.options.bread}
// // // //           </li>
// // // //         ))}
// // // //       </ul>
// // // //       <button>구매</button>
// // // //     </div>


// // // // import React, { Component } from 'react';

// // // // /**
// // // //  * 장바구니 내용을 확인하고 구매를 진행하는 페이지 컴포넌트
// // // //  * (클래스형 컴포넌트 버전)
// // // //  *
// // // //  * @param {object} props
// // // //  * @param {Array} props.cart - 장바구니 항목 배열
// // // //  * @param {Function} props.setShowPurchase - 구매 페이지 표시 여부를 제어하는 함수
// // // //  */
// // // // export default class SetOption extends Component {
// // // //   // 1. state를 constructor 또는 클래스 프로퍼티로 초기화합니다.
// // // //   // (함수형 컴포넌트의 useState(false)와 동일)
// // // //   state = {
// // // //     isBuyTrue: false,
// // // //   };

// // // //   /**
// // // //    * 옵션 객체를 "이름: 수량" 문자열로 변환하는 헬퍼 함수
// // // //    * (클래스 메서드로 변경)
// // // //    * @param {object} options - 예: { "steak": 2, "bread": 1 }
// // // //    * @returns {string} - 예: "steak: 2, bread: 1"
// // // //    */
// // // //   renderOptions(options) {
// // // //     return Object.entries(options)
// // // //       .filter(([key, value]) => value > 0) // 수량이 0보다 큰 항목만
// // // //       .map(([key, value]) => `${key}: ${value}`) // 예: "steak: 2"
// // // //       .join(', '); // 예: "steak: 2, bread: 1"
// // // //   }

// // // //   // 2. 모든 JSX는 render() 메서드 안에서 반환되어야 합니다.
// // // //   render() {
// // // //     // 3. props는 'this.props'를 통해 접근합니다.
// // // //     const { cart, setShowPurchase } = this.props;

// // // //     // 4. state는 'this.state'를 통해 접근합니다. (현재 isBuyTrue는 사용되지 않음)
// // // //     // const { isBuyTrue } = this.state;
// // // //     // state를 업데이트하려면 this.setState({ isBuyTrue: true })를 사용합니다.

// // // //     return (
// // // //       <div style={{ padding: '20px' }}>
// // // //         {/* props로 받은 함수를 그대로 호출 */}
// // // //         <button onClick={() => setShowPurchase(false)}>뒤로 가기</button>
// // // //         <h2>구매 페이지</h2>
// // // //         <ul>
// // // //           {/* this.props.cart를 사용 */}
// // // //           {cart.map((item, idx) => (
// // // //             <li key={idx}>
// // // //               <strong>{item.menu}</strong> |{' '}
// // // //               {item.serviceLevel}
// // // //               <br />
// // // //               <small style={{ color: '#555' }}>
// // // //                 {/* 클래스 메서드를 호출하려면 'this.'를 붙여야 함 */}
// // // //                 {this.renderOptions(item.options)}
// // // //               </small>
// // // //             </li>
// // // //           ))}
// // // //           <div>아마 디폴트 배달정보 컴포넌트 불러올 곳...</div>
// // // //           <div>배달정보 확인하고 수정하기. 신용카드, 주소, 받는사람명</div>
// // // //           <button>
// // // //             {/* 이 버튼은 비어있었으므로 그대로 둡니다. */}
// // // //           </button>
// // // //         </ul>
// // // //         <button>구매</button>
// // // //       </div>
// // // //     );
// // // //   }
// // // // }
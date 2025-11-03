import React, { Component } from 'react';

/**
 * 장바구니 내용을 확인하고 구매를 진행하는 페이지 컴포넌트
 * (클래스형 컴포넌트 버전)
 *
 * @param {object} props
 * @param {Array} props.cart - 장바구니 항목 배열
 * @param {Function} props.setShowPurchase - (OrderPage의 backToOrder 함수가 연결됨)
 */
export default class SetOption extends Component {
  // 1. state를 constructor 또는 클래스 프로퍼티로 초기화합니다.
  state = {
    isBuyTrue: false,
  };

  /**
   * 옵션 객체를 "이름: 수량" 문자열로 변환하는 헬퍼 함수
   * (클래스 메서드로 변경)
   * @param {object} options - 예: { "steak": 2, "bread": 1 }
   * @returns {string} - 예: "steak: 2, bread: 1"
   */
  renderOptions(options) {
    return Object.entries(options)
      .filter(([key, value]) => value > 0) // 수량이 0보다 큰 항목만
      .map(([key, value]) => `${key}: ${value}`) // 예: "steak: 2"
      .join(', '); // 예: "steak: 2, bread: 1"
  }

  // 2. 모든 JSX는 render() 메서드 안에서 반환되어야 합니다.
  render() {
    // 3. props는 'this.props'를 통해 접근합니다.
    const { cart, setShowPurchase } = this.props;

    return (
      <div style={{ padding: '20px' }}>
        {/* props로 받은 함수를 그대로 호출 (setShowPurchase(false) 실행) */}
        <button onClick={() => setShowPurchase(false)}>뒤로 가기</button>
        <h2>구매 페이지</h2>
        <ul>
          {/* this.props.cart를 사용 */}
          {cart.map((item, idx) => (
            <li key={idx} style={{ marginBottom: '10px' }}>
              <strong>{item.menu}</strong> |{' '}
              {/* OrderPage의 데이터 구조에 맞춰 'item.servingStyle'을 사용 */}
              {item.servingStyle}
              <br />
              <small style={{ color: '#555' }}>
                {/* 클래스 메서드를 호출하려면 'this.'를 붙여야 함 */}
                {this.renderOptions(item.options)}
              </small>
            </li>
          ))}
          <div style={{ marginTop: '20px', borderTop: '1px solid #eee', paddingTop: '10px' }}>
            아마 디폴트 배달정보 컴포넌트 불러올 곳...
          </div>
          <div>배달정보 확인하고 수정하기. 신용카드, 주소, 받는사람명</div>
        </ul>
        <button style={{ marginTop: '20px', padding: '10px 20px' }}>구매</button>
      </div>
    );
  }
}

// /** =====================
//    * 구매 페이지 전환
//    * ===================== */
//   const goPurchase = () => {
//     const newCart = menuManager.go_buy_page(); // 내부 showPurchase = true 됨
//     setCart(newCart); // 카트 데이터 동기화
//     setShowPurchase(true); // React 상태도 true로 변경
//   };

//   const backToOrder = () => {
//     menuManager.close_buy_page(); // 내부 showPurchase = false 됨
//     setShowPurchase(false); // React 상태도 false로 변경
//   };

//   /** =====================
//    * 구매 페이지 (Sub-Component)
//    * ===================== */
//   const PurchasePage = () => (
//     <div style={{ padding: "20px" }}>
//       <button onClick={backToOrder}>뒤로가기</button>
//       <h2>구매 페이지</h2>
//       <ul>
//         {cart.map((item, idx) => (
//           <li key={idx}>
//             {item.menu} | {item.servingStyle} | 🥩{item.options.steak} 🍷
//             {item.options.wine} 🍞{item.options.bread}
//           </li>
//         ))}
//       </ul>
//       <button>구매</button>
//     </div>


// import React, { Component } from 'react';

// /**
//  * 장바구니 내용을 확인하고 구매를 진행하는 페이지 컴포넌트
//  * (클래스형 컴포넌트 버전)
//  *
//  * @param {object} props
//  * @param {Array} props.cart - 장바구니 항목 배열
//  * @param {Function} props.setShowPurchase - 구매 페이지 표시 여부를 제어하는 함수
//  */
// export default class SetOption extends Component {
//   // 1. state를 constructor 또는 클래스 프로퍼티로 초기화합니다.
//   // (함수형 컴포넌트의 useState(false)와 동일)
//   state = {
//     isBuyTrue: false,
//   };

//   /**
//    * 옵션 객체를 "이름: 수량" 문자열로 변환하는 헬퍼 함수
//    * (클래스 메서드로 변경)
//    * @param {object} options - 예: { "steak": 2, "bread": 1 }
//    * @returns {string} - 예: "steak: 2, bread: 1"
//    */
//   renderOptions(options) {
//     return Object.entries(options)
//       .filter(([key, value]) => value > 0) // 수량이 0보다 큰 항목만
//       .map(([key, value]) => `${key}: ${value}`) // 예: "steak: 2"
//       .join(', '); // 예: "steak: 2, bread: 1"
//   }

//   // 2. 모든 JSX는 render() 메서드 안에서 반환되어야 합니다.
//   render() {
//     // 3. props는 'this.props'를 통해 접근합니다.
//     const { cart, setShowPurchase } = this.props;

//     // 4. state는 'this.state'를 통해 접근합니다. (현재 isBuyTrue는 사용되지 않음)
//     // const { isBuyTrue } = this.state;
//     // state를 업데이트하려면 this.setState({ isBuyTrue: true })를 사용합니다.

//     return (
//       <div style={{ padding: '20px' }}>
//         {/* props로 받은 함수를 그대로 호출 */}
//         <button onClick={() => setShowPurchase(false)}>뒤로 가기</button>
//         <h2>구매 페이지</h2>
//         <ul>
//           {/* this.props.cart를 사용 */}
//           {cart.map((item, idx) => (
//             <li key={idx}>
//               <strong>{item.menu}</strong> |{' '}
//               {item.serviceLevel}
//               <br />
//               <small style={{ color: '#555' }}>
//                 {/* 클래스 메서드를 호출하려면 'this.'를 붙여야 함 */}
//                 {this.renderOptions(item.options)}
//               </small>
//             </li>
//           ))}
//           <div>아마 디폴트 배달정보 컴포넌트 불러올 곳...</div>
//           <div>배달정보 확인하고 수정하기. 신용카드, 주소, 받는사람명</div>
//           <button>
//             {/* 이 버튼은 비어있었으므로 그대로 둡니다. */}
//           </button>
//         </ul>
//         <button>구매</button>
//       </div>
//     );
//   }
// }
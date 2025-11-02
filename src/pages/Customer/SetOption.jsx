import React, { useEffect, useState } from 'react';

/**
 * 장바구니 내용을 확인하고 구매를 진행하는 페이지 컴포넌트
 * (기존 OrderPage의 PurchasePage 로직을 분리)
 * @param {object} props
 * @param {Array} props.cart - 장바구니 항목 배열
 * @param {Function} props.setShowPurchase - 구매 페이지 표시 여부를 제어하는 함수
 */
export default function SetOption({ cart, setShowPurchase }) {
  /**
   * 옵션 객체를 "이름: 수량" 문자열로 변환하는 헬퍼 함수
   * @param {object} options - 예: { "steak": 2, "bread": 1 }
   * @returns {string} - 예: "steak: 2, bread: 1"
   */
  const renderOptions = (options) => {
    return Object.entries(options)
      .filter(([key, value]) => value > 0) // 수량이 0보다 큰 항목만
      .map(([key, value]) => `${key}: ${value}`) // 예: "steak: 2"
      .join(', '); // 예: "steak: 2, bread: 1"
  };
  const [isBuyTrue, setIsBuyTrue] = useState(false);

  return (
    <div style={{ padding: '20px' }}>
      <button onClick={() => setShowPurchase(false)}>뒤로 가기</button>
      <h2>구매 페이지</h2>
      <ul>
        {cart.map((item, idx) => (
          <li key={idx}>
            <strong>{item.menu}</strong> |{' '}
            {item.serviceLevel}
            <br />
            <small style={{ color: '#555' }}>
              {/* 동적으로 옵션 렌더링 */}
              {renderOptions(item.options)}
            </small>
          </li>
        ))}
        <div>아마 디폴트 배달정보 컴포넌트 불러올 곳...</div>
        <div>배달정보 확인하고 수정하기. 신용카드, 주소, 받는사람명</div>
        <button>

        </button>
      </ul>
      <button>구매</button>
    </div>
  );
}

import React, { Component } from 'react';

export default class CartButton extends Component {
  // 클래스형 컴포넌트는 render() 메서드가 필수이며,
  // 이 메서드가 JSX를 반환해야 합니다.
  render() {
    // 함수형 컴포넌트와 달리, props는 'this.props'를 통해 접근합니다.
    const { cart, setShowPurchase } = this.props;

    // props를 기반으로 한 간단한 로직 (동일)
    const cartCount = cart ? cart.length : 0;
    const hasItems = cartCount > 0;

    return (
      // (JSX 구조는 동일하게 사용 가능)
      <div 
        style={{ position: 'relative' }}
        title={hasItems ? `${cartCount}개의 아이템이 있습니다. 클릭하여 결제` : '장바구니가 비어있습니다.'}
      >
        <span
          style={{ 
            fontSize: '24px', 
            cursor: hasItems ? 'pointer' : 'default',
            opacity: hasItems ? 1 : 0.5,
          }}
          // onClick 핸들러에서 this.props로 함수를 호출합니다.
          // 아이템이 있을 때만 클릭 가능하도록 처리
          onClick={() => {
            if (hasItems) {
              setShowPurchase(true);
            }
          }}
        >
          🛒
        </span>
        
        {/* 장바구니에 아이템이 있을 때만 뱃지 표시 */}
        {hasItems && (
          <span style={styles.cartBadge}>
            {cartCount}
          </span>
        )}
      </div>
    );
  }
}

// 스타일 객체 (파일 하단 또는 외부에 정의)
const styles = {
  cartBadge: {
    position: 'absolute',
    top: -5,
    right: -10,
    background: 'red',
    color: '#fff',
    borderRadius: '50%',
    padding: '2px 6px',
    fontSize: '12px',
    pointerEvents: 'none', // 뱃지가 클릭 이벤트를 가로채지 않도록 설정
  },
};
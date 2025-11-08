import React, { useState, useEffect, useRef } from 'react'; // ✅ useRef import
import { useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../../supabaseClient'; 
import { v4 as uuidv4 } from 'uuid'; 

/**
 * SetOption에서 받은 주문 정보를 Supabase에 최종 저장하는 컴포넌트
 */
export default function Order() {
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

  /**
   * Supabase 'orders' 테이블에 주문을 생성하는 함수
   */
  const update_order = async (orderId, setop, isBuyTrue, orderStatus, orderDate) => {
    // ... (함수 내용은 동일) ...
    console.log("Supabase에 주문 저장 시도:", orderId);

    const { error } = await supabase
      .from('orders')
      .insert({
        order_id: orderId,
        setop_data: setop,
        payment_success: isBuyTrue,
        order_status: orderStatus,
        created_at: orderDate,
      });

    if (error) {
      console.error("Supabase 저장 실패:", error.message);
      setError(error.message);
    } else {
      console.log("Supabase 저장 성공:", orderId);
      setOrderStatus(orderStatus);
    }
    setIsLoading(false);
  };

  /**
   * 주문 상태만 별도로 업데이트하는 함수
   */
  const update_status = async (status) => {
    // ... (함수 내용은 동일) ...
  };

  // 컴포넌트 마운트 시 주문 생성 로직 실행
  useEffect(() => {
    // 1. 비정상 접근 차단
    if (!isBuyTrue || !setop) {
      console.error("결제 정보(isBuyTrue) 또는 주문 내역(setop)이 없습니다.");
      setError("잘못된 접근입니다. 주문 페이지로 돌아갑니다.");
      setIsLoading(false);
      setTimeout(() => navigate('/'), 3000);
      return;
    }

    // ✅ [수정] 
    // StrictMode 게이트: hasRun.current가 true이면 (두 번째 실행) 즉시 중단
    if (hasRun.current) {
      console.warn("useEffect가 두 번째 실행되었습니다. 주문 저장을 건너뜁니다.");
      return; 
    }
    // 첫 번째 실행 시, 플래그를 true로 설정
    hasRun.current = true;

    // 2. 주문 정보 생성
    const newOrderId = uuidv4();
    const newOrderDate = new Date().toISOString();
    const initialStatus = 'confirmed';

    setOrderId(newOrderId); 

    // 3. Supabase에 주문 전송
    update_order(newOrderId, setop, isBuyTrue, initialStatus, newOrderDate);

  // ✅ [수정] 
  // 의존성 배열을 명확하게 (location.state 대신 그 안의 값)
  }, [isBuyTrue, setop, navigate]); 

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
// import React, { useState, useEffect } from 'react';
// import { useLocation, useNavigate } from 'react-router-dom';
// import { supabase } from '../../supabaseClient'; // ✅ Supabase 클라이언트 import (경로 확인)
// import { v4 as uuidv4 } from 'uuid'; // ✅ orderId 생성을 위한 uuid import

// /**
//  * SetOption에서 받은 주문 정보를 Supabase에 최종 저장하는 컴포넌트
//  * (이 컴포넌트는 UI가 거의 없고, 백그라운드 처리를 담당합니다)
//  */
// export default function Order() {
//   const location = useLocation();
//   const navigate = useNavigate();

//   // SetOption.jsx에서 state로 전달받은 데이터
//   const { setop, isBuyTrue } = location.state || {};

//   // 주문 상태 관리
//   const [orderId, setOrderId] = useState(null);
//   const [orderStatus, setOrderStatus] = useState('pending'); // 초기 상태
//   const [error, setError] = useState(null);
//   const [isLoading, setIsLoading] = useState(true);

//   /**
//    * ✅ [요청사항] Supabase 'orders' 테이블에 주문을 생성/업데이트하는 함수
//    */
//   const update_order = async (orderId, setop, isBuyTrue, orderStatus, orderDate) => {
//     console.log("Supabase에 주문 저장 시도:", orderId);

//     const { error } = await supabase
//       .from('orders')
//       .insert({
//         order_id: orderId,         // PK (uuid)
//         setop_data: setop,         // 주문 내역 (jsonb)
//         payment_success: isBuyTrue, // 결제 성공 여부 (boolean)
//         order_status: orderStatus,  // 주문 상태 (text)
//         created_at: orderDate,     // 주문 생성일 (timestamptz)
//       });

//     if (error) {
//       console.error("Supabase 저장 실패:", error.message);
//       setError(error.message);
//     } else {
//       console.log("Supabase 저장 성공:", orderId);
//       setOrderStatus(orderStatus); // 상태 업데이트 (예: 'confirmed')
//     }
//     setIsLoading(false);
//   };

//   /**
//    * ✅ [요청사항] 주문 상태만 별도로 업데이트하는 함수
//    * (예: 관리자 페이지 또는 배송 시작 시 호출)
//    */
//   const update_status = async (status) => {
//     if (!orderId) {
//       console.warn("orderId가 아직 설정되지 않아 상태를 업데이트할 수 없습니다.");
//       return;
//     }
    
//     console.log(`Supabase 상태 업데이트 시도: ${orderId} -> ${status}`);
//     setOrderStatus(status); // UI 즉시 반영

//     const { error } = await supabase
//       .from('orders')
//       .update({ order_status: status })
//       .eq('order_id', orderId);

//     if (error) {
//       console.error("Supabase 상태 업데이트 실패:", error.message);
//       // (에러 발생 시 UI 롤백 등 처리)
//     }
//   };

//   // 컴포넌트 마운트 시 주문 생성 로직 실행
//   useEffect(() => {
//     // 1. 비정상 접근 차단
//     if (!isBuyTrue || !setop) {
//       console.error("결제 정보(isBuyTrue) 또는 주문 내역(setop)이 없습니다.");
//       setError("잘못된 접근입니다. 주문 페이지로 돌아갑니다.");
//       setIsLoading(false);
//       // 3초 후 홈으로 리디렉션
//       setTimeout(() => navigate('/'), 3000);
//       return;
//     }

//     // 2. ✅ [요청사항] 주문 정보 생성
//     const newOrderId = uuidv4();      // orderId (랜덤 ID, pk)
//     const newOrderDate = new Date().toISOString(); // orderDate (created_at)
//     const initialStatus = 'confirmed'; // isBuyTrue가 true이므로 '확정' 상태

//     setOrderId(newOrderId); // state에 ID 저장

//     // 3. ✅ [요청사항] Supabase에 주문 전송
//     update_order(newOrderId, setop, isBuyTrue, initialStatus, newOrderDate);

//   }, [location.state]); // location.state가 변경될 때만 (사실상 1회) 실행

//   // --- 렌더링 ---

//   if (isLoading) {
//     return (
//       <div style={{ padding: '40px', textAlign: 'center' }}>
//         <h2>주문 처리 중...</h2>
//         <p>잠시만 기다려주세요. 주문을 시스템에 저장하고 있습니다.</p>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div style={{ padding: '40px', textAlign: 'center', color: 'red' }}>
//         <h2>주문 처리 실패</h2>
//         <p>{error}</p>
//       </div>
//     );
//   }

//   // 주문 성공
//   return (
//     <div style={{ padding: '40px', textAlign: 'center' }}>
//       <h2>주문이 완료되었습니다!</h2>
//       <p>주문해 주셔서 감사합니다.</p>
//       <div style={{ background: '#f4f4f4', padding: '15px', borderRadius: '8px', display: 'inline-block' }}>
//         <p><strong>주문 번호:</strong> {orderId}</p>
//         <p><strong>주문 상태:</strong> {orderStatus}</p>
//       </div>
//       <br />
//       <button 
//         onClick={() => update_status('shipping')} // ✅ update_status 테스트용 버튼
//         style={{ marginTop: '20px' }}
//       >
//         (테스트) 배송 시작으로 변경
//       </button>
//       <button 
//         onClick={() => navigate('/')} 
//         style={{ marginTop: '20px', marginLeft: '10px' }}
//       >
//         홈으로 돌아가기
//       </button>
//     </div>
//   );
// }
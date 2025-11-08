import React, { useState, useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { supabase } from "../../supabaseClient";

// ================================================================
// 1. CustomerOrderTask 클래스
// ================================================================
class CustomerOrderTask {
  #supabase;

  constructor(supabaseClient) {
    if (!supabaseClient) throw new Error("Supabase 클라이언트가 필요합니다.");
    this.#supabase = supabaseClient;
  }

  async fetchCurrentOrders() {
    const { data, error } = await this.#supabase
      .from("orders")
      .select("*")
      .in("order_status", ["confirmed", "shipping", "delivered"])
      .eq("got_order", false)
      .order("created_at", { ascending: false });

    if (error) console.error("실시간 주문 조회 실패:", error.message);
    return { data, error };
  }

  async confirmReceipt(orderId) {
    const { data, error } = await this.#supabase
      .from("orders")
      .update({
        got_order: true,
        order_status: "completed",
      })
      .eq("order_id", orderId)
      .select();

    if (error) console.error("수령 확인 실패:", error.message);
    return { data: data ? data[0] : null, error };
  }
}

// ================================================================
// 2. 헬퍼 함수
// ================================================================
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
export default function NowOrder() {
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
  if (loading) return <div style={styles.container}><p>실시간 주문을 불러오는 중...</p></div>;
  if (error) return <div style={styles.container}><p style={styles.errorText}>데이터 로드 오류: {error}</p></div>;

  return (
    <div style={styles.container}>
      {/* ✅ navigate로 전달된 임시 주문 데이터 */}
      {localCart.length > 0 && (
        <div style={styles.tempOrderCard}>
          <h3>🛍️ 방금 생성된 주문 (임시 미등록)</h3>
          <ul style={styles.itemList}>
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
          <div key={order.order_id} style={styles.orderCard}>
            <div style={styles.orderHeader}>
              <strong>주문 번호: {order.order_id.substring(0, 8)}...</strong>
              <span>({new Date(order.created_at).toLocaleString()})</span>
            </div>

            <p style={styles.statusText}>
              <strong>주문 상태:</strong> {getStatusText(order.order_status)}
            </p>

            <ul style={styles.itemList}>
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
                style={styles.confirmButton}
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

// import React, { useState, useEffect, useMemo } from 'react';
// import { supabase } from '../../supabaseClient'; // ✅ Supabase 클라이언트

// // ================================================================
// // 1. CustomerOrderTask 클래스 (비즈니스 로직)
// // ================================================================

// /**
//  * 고객의 주문 관련 작업을 관리하는 클래스 (Supabase 데이터 핸들링)
//  */
// class CustomerOrderTask {
//   #supabase;

//   /**
//    * @param {object} supabaseClient - Supabase 클라이언트 인스턴스
//    */
//   constructor(supabaseClient) {
//     if (!supabaseClient) {
//       throw new Error("Supabase 클라이언트가 필요합니다.");
//     }
//     this.#supabase = supabaseClient;
//   }

//   /**
//    * ✅ [요청사항 수정]
//    * '수령 확인 전'인 주문 목록을 가져옵니다.
//    * (단순화를 위해 'userId' 필터링을 임시로 제거합니다)
//    */
//   async fetchCurrentOrders() {
//     // 1. got_order가 false (아직 수령 확인 안 함)
//     // 2. order_status가 'shipping' 또는 'delivered' (배송 시작됨)
//     const { data, error } = await this.#supabase
//       .from('orders')
//       .select('*')
//       // ✅ [수정] .filter('setop_data->deliveryInfo->>userId', 'eq', currentUserId) -> 제거됨
//       .in('order_status', ['confirmed', 'shipping', 'delivered'])
//       .eq('got_order', false)
//       .order('created_at', { ascending: false }); // 최근 주문이 위로

//     if (error) {
//       console.error("실시간 주문 조회 실패:", error.message);
//     }
    
//     return { data, error };
//   }

//   /**
//    * ✅ [요청사항] '수령 확인' (got_order) 버튼 클릭 시 DB 업데이트
//    * @param {string} orderId - 수령 확인한 주문의 UUID
//    */
//   async confirmReceipt(orderId) {
//     const { data, error } = await this.#supabase
//       .from('orders')
//       .update({ 
//         got_order: true,         // ✅ got_order 플래그 설정
//         order_status: 'completed' // ✅ 주문 상태 '완료'로 변경
//       })
//       .eq('order_id', orderId)
//       .select(); // 업데이트된 행을 반환

//     if (error) {
//       console.error("수령 확인 실패:", error.message);
//     }
    
//     return { data: data ? data[0] : null, error };
//   }
// }

// // ================================================================
// // 2. 헬퍼 함수 (순수 함수)
// // ================================================================

// /**
//  * 주문 상태(text)를 한글로 변환하는 헬퍼 함수
//  */
// function getStatusText(status) {
//   switch (status) {
//     case 'confirmed':
//       return '주문 제작 중 (결제 완료)';
//     case 'shipping':
//       return '배송 중';
//     case 'delivered':
//       return '배달 완료';
//     case 'completed':
//       return '수령 완료';
//     default:
//       return status;
//   }
// }

// // ================================================================
// // 3. NowOrder 컴포넌트 (UI 인터페이스)
// // ================================================================

// export default function NowOrder() {
//   const [currentOrders, setCurrentOrders] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   // ✅ [수정] 1. CustomerOrderTask 클래스 인스턴스 생성
//   const orderTask = useMemo(() => new CustomerOrderTask(supabase), []);

//   // ✅ [수정] 2. 컴포넌트 마운트 시 (userId 없이) 주문 로드
//   useEffect(() => {
//     loadOrders();
//   }, [orderTask]); // orderTask가 준비되면 실행

//   /**
//    * Supabase에서 현재 진행 중인 주문을 가져오는 함수
//    */
//   const loadOrders = async () => {
//     setLoading(true);
//     setError(null);
    
//     // ✅ OOP: 클래스의 메서드 호출
//     const { data, error } = await orderTask.fetchCurrentOrders(); 

//     if (error) {
//       setError(error.message);
//     } else {
//       setCurrentOrders(data);
//     }
//     setLoading(false);
//   };

//   /**
//    * '수령 확인' 버튼 클릭 핸들러
//    * (UI 상태 변경 및 클래스 메서드 호출)
//    * @param {string} orderId - 수령 확인한 주문의 UUID
//    */
//   const handleConfirmReceipt = async (orderId) => {
//     // ✅ OOP: 클래스의 메서드 호출
//     const { data: updatedOrder, error } = await orderTask.confirmReceipt(orderId);

//     if (error) {
//       alert(`수령 확인 실패: ${error.message}`);
//     } else {
//       // 성공 시, UI에서 즉시 해당 주문 제거
//       setCurrentOrders((prevOrders) =>
//         prevOrders.filter((o) => o.order_id !== orderId)
//       );
//       console.log("수령 확인 완료:", updatedOrder);
//     }
//   };

//   // --- 렌더링 로직 (UI) ---

//   if (loading) {
//     return <div style={styles.container}><p>실시간 주문을 불러오는 중...</p></div>;
//   }
  
//   if (error) {
//     // ✅ [수정] 로그인 에러 대신 DB 에러 표시
//     return <div style={styles.container}><p style={styles.errorText}>데이터 로드 오류: {error}</p></div>;
//   }

//   if (currentOrders.length === 0) {
//     return (
//       <div style={styles.container}>
//         <p>현재 배송 중이거나 도착한 주문이 없습니다.</p>
//       </div>
//     );
//   }

//   return (
//     <div style={styles.container}>
//       {currentOrders.map((order) => (
//         <div key={order.order_id} style={styles.orderCard}>
//           <div style={styles.orderHeader}>
//             <strong>주문 번호: {order.order_id.substring(0, 8)}...</strong>
//             <span>({new Date(order.created_at).toLocaleString()})</span>
//           </div>
          
//           <p style={styles.statusText}>
//             <strong>주문 상태:</strong> {getStatusText(order.order_status)}
//           </p>

//           <ul style={styles.itemList}>
//             {order.setop_data.menu.map((item, index) => (
//               <li key={index}>
//                 {item.menuName} | {item.serviceName}
//                 <small style={{ color: '#555' }}> ({item.options})</small>
//               </li>
//             ))}
//           </ul>
          
//           {order.order_status === 'delivered' && (
//             <button 
//               style={styles.confirmButton}
//               onClick={() => handleConfirmReceipt(order.order_id)}
//             >
//               수령 확인
//             </button>
//           )}
//         </div>
//       ))}
//     </div>
//   );
// }

// ================================================================
// 4. 스타일 (기존과 동일)
// ================================================================
const styles = {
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
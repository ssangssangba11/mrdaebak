import React, { useState, useMemo, useEffect } from 'react';
import { supabase } from '../../supabaseClient'; // ✅ Supabase 클라이언트 import (경로 확인)

// ================================================================
// (HELPER) 주문 상태 텍스트 변환 (요청 사항)
// ================================================================

function getStatusText(status) {
  switch (status) {
    case "confirmed":
      return "주문 제작 중 (결제 완료)"; // 셰프가 완료했으나 배달 시작 전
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
// 1. DeliverTask 클래스 (비즈니스 로직)
// ================================================================

/**
 * 배달원의 작업을 관리하는 클래스 (Supabase 데이터 핸들링)
 */
class DeliverTask {
  #supabase;

  /**
   * @param {object} supabaseClient - Supabase 클라이언트 인스턴스
   */
  constructor(supabaseClient) {
    if (!supabaseClient) {
      throw new Error("Supabase 클라이언트가 필요합니다.");
    }
    this.#supabase = supabaseClient;
  }

  /**
   * ✅ [요청사항 반영]
   * 특정 배달원에게 할당된, '아직 배달 완료되지 않은' 주문 목록을
   * 가장 오래된 순(created_at 오름차순)으로 가져옵니다.
   * (셰프가 요리 완료(finished_cook=true)하고, 배달원(selected_deliver)을 지정한 건)
   *
   * @param {number} driverId - 배달원 ID (smallint)
   */
  async fetchAssignedOrders(driverId) {
    const { data, error } = await this.#supabase
      .from('orders')
      .select('*') // 모든 컬럼
      .eq('selected_deliver', driverId) // (1) 나에게 배정됨
      .eq('finished_cook', true) // (2) 요리 완료됨
      .neq('order_status', 'delivered') // (3) '배달 완료'가 아닌 모든 건
      // .neq('order_status', 'completed') // '수령 완료'도 제외하려면 추가
      .order('created_at', { ascending: true }); // (4) 오래된 순 정렬

    if (error) {
      console.error("Supabase 배달 목록 조회 실패:", error.message);
      return { data: null, error };
    }

    return { data, error: null };
  }

  /**
   * ✅ [요청 함수: check_deliver]
   * 주문 상태를 'shipping'(배송 중)으로 변경합니다.
   *
   * @param {string} orderId - 주문 UUID
   */
  async startDelivery(orderId) {
    const { data, error } = await this.#supabase
      .from('orders')
      .update({
        order_status: 'shipping',
        // got_order: true // (필요시) 배달원이 주문을 '수락'했음을 표시
      })
      .eq('order_id', orderId)
      .select();

    if (error) {
      console.error("Supabase '배달 시작' 업데이트 실패:", error.message);
      return { data: null, error };
    }
    return { data: data[0], error: null };
  }

  /**
   * ✅ [요청 함수: complete_deliver]
   * 주문 상태를 'delivered'(배달 완료)로 변경합니다.
   * (nowDelivery가 3일시 -> DB 상태 전환)
   *
   * @param {string} orderId - 주문 UUID
   */
  async completeDelivery(orderId) {
    const { data, error } = await this.#supabase
      .from('orders')
      .update({
        order_status: 'delivered',
      })
      .eq('order_id', orderId)
      .select();

    if (error) {
      console.error("Supabase '배달 완료' 업데이트 실패:", error.message);
      return { data: null, error };
    }
    return { data: data[0], error: null };
  }
}

// ================================================================
// 2. Mock Data (가상 드라이버 정보)
// ================================================================

// (가상) 현재 로그인한 배달 직원의 정보
// (실제 앱에서는 이 부분이 로그인 세션이나 Context API를 통해 전달됩니다.)
const MOCK_CURRENT_DRIVER = {
  id: 2, // '이신속'의 ID (smallint)
  name: '이신속',
  maxCapacity: 3, // (원본 코드의 availableDeliver: 최대 동시 배달 가능 건수)
};

// ================================================================
// 3. DeliverAct 컴포넌트 (UI 인터페이스)
// ================================================================

/**
 * 배달 직원용 배달 관리 페이지 컴포넌트
 */
export default function DeliverAct() {
  // ✅ [수정] 현재 드라이버 정보 (Mock 사용)
  const [driverInfo, setDriverInfo] = useState(MOCK_CURRENT_DRIVER);
  
  // ✅ [수정] DB에서 가져온 배달 목록
  const [assignedOrders, setAssignedOrders] = useState([]);
  
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // ✅ [수정] DeliverTask 클래스 인스턴스 생성
  const deliverTask = useMemo(() => new DeliverTask(supabase), []);

  // ✅ [수정] 컴포넌트 마운트 시 Supabase에서 배달 목록 로드
  useEffect(() => {
    loadAssignedOrders();
  }, [deliverTask, driverInfo.id]); // driverInfo.id가 바뀔 때(로그인 변경 시) 새로고침

  /**
   * Supabase에서 할당된 주문을 비동기 로드하는 함수
   */
  async function loadAssignedOrders() {
    setIsLoading(true);
    setError(null);
    
    const { data, error } = await deliverTask.fetchAssignedOrders(driverInfo.id);
    
    if (error) {
      setError(error.message);
    } else {
      setAssignedOrders(data);
    }
    setIsLoading(false);
  }

  // --- 요청 변수 (상태에서 파생) ---

  /**
   * ✅ [요청 변수: nowDelivery]
   * 원본 코드의 'nowDelivery' (현재 배달 건수)
   * (요청하신 'nowDelivery' (1,2,3)은 DB의 order_status로 대체함)
   */
  const nowDeliveryCount = useMemo(() => {
    return assignedOrders.filter(o => o.order_status === 'shipping').length;
  }, [assignedOrders]);

  /**
   * ✅ [요청 변수: isStarted]
   * '배송 중'인 건이 하나라도 있는지 유무 (bool)
   */
  const isStarted = nowDeliveryCount > 0;

  /**
   * ✅ [요청 변수: availableDeliver]
   * 원본 코드의 'availableDeliver' (최대 가능 건수)
   * (요청하신 'availableDeliver' (id 리스트)는 Chef의 역할이므로 여기서는 제외)
   */
  const maxCapacity = driverInfo.maxCapacity;

  // --- 핸들러 함수 ---

  /**
   * ✅ [요청 함수: check_deliver]
   * "배달 시작" 버튼 클릭 시
   */
  const handleStartDelivery = async (orderId) => {
    // (1) UI 즉시 업데이트 (Optimistic Update)
    setAssignedOrders((prevOrders) =>
      prevOrders.map((order) =>
        order.order_id === orderId
          ? { ...order, order_status: 'shipping' } // 상태를 'shipping'으로 변경
          : order
      )
    );

    // (2) Supabase DB 업데이트 요청
    const { error } = await deliverTask.startDelivery(orderId);

    // (3) 실패 시: UI 롤백 및 알림
    if (error) {
      alert(`[배달 시작 실패] ${error.message}\n데이터를 다시 로드합니다.`);
      loadAssignedOrders(); // 데이터 원복
    }
  };

  /**
   * ✅ [요청 함수: complete_deliver]
   * "배달 완료" 버튼 클릭 시
   */
  const handleCompleteDelivery = async (orderId) => {
    // (1) UI 즉시 업데이트 (Optimistic Update)
    // 완료된 건을 목록에서 즉시 제거
    setAssignedOrders((prevOrders) =>
      prevOrders.filter((order) => order.order_id !== orderId)
    );
    
    // (2) Supabase DB 업데이트 요청
    const { error } = await deliverTask.completeDelivery(orderId);

    // (3) 실패 시: UI 롤백 및 알림
    if (error) {
      alert(`[배달 완료 실패] ${error.message}\n데이터를 다시 로드합니다.`);
      loadAssignedOrders(); // 데이터 원복
    }
  };
  
  // --- 렌더링 로직 ---

  if (isLoading) {
    return <div style={styles.container}><h1>배달 목록 로딩 중...</h1></div>;
  }
  
  if (error) {
    return <div style={styles.container}>
      <h1 style={{color: 'red'}}>오류 발생: {error}</h1>
      <button onClick={loadAssignedOrders}>재시도</button>
    </div>;
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>{driverInfo.name}님 (배달 페이지)</h1>
      <div style={styles.driverStatus}>
        <span>
          {/* ✅ [수정] 원본 'nowDelivery' -> nowDeliveryCount */}
          현재 배달: <strong>{nowDeliveryCount}</strong> 건 / 최대{' '}
          {/* ✅ [수정] 원본 'availableDeliver' -> maxCapacity */}
          {maxCapacity} 건
        </span>
        <span style={{ marginLeft: '20px', color: isStarted ? 'blue' : '#555' }}>
          {/* ✅ [요청 변수] isStarted 반영 */}
          (배송 상태: {isStarted ? '배송 중' : '대기 중'})
        </span>
      </div>

      <h2 style={styles.subTitle}>할당된 배달 (시급한 순)</h2>
      <div style={styles.deliveryListContainer}>
        {/* ✅ [수정] DB에서 가져온 assignedOrders 사용 */}
        {assignedOrders.length > 0 ? (
          assignedOrders.map((order) => (
            <div
              key={order.order_id}
              style={
                order.order_status === 'shipping'
                  ? { ...styles.deliveryItem, ...styles.deliveryItemDelivering }
                  : styles.deliveryItem
              }
            >
              <div style={styles.deliveryHeader}>
                <strong>주문 번호: {order.order_id.substring(0, 8)}...</strong>
                <span>(접수: {new Date(order.created_at).toLocaleTimeString()})</span>
              </div>
              
              {/* ✅ [수정] DB의 setop_data에서 주소와 메뉴 항목 추출 */}
              <p style={styles.address}>
                <strong>배달지:</strong> {order.setop_data?.address || '주소 정보 없음'}
              </p>
              <ul style={styles.itemList}>
                {order.setop_data.menu.map((item, index) => (
                   <li key={index}>
                     {item.menuName} | {item.serviceName}
                     <small style={{ color: '#555' }}> ({item.options})</small>
                   </li>
                ))}
              </ul>

              <div style={styles.buttonContainer}>
                {/* ✅ [요청사항 반영] 
                  'shipping'도 아니고 'delivered'도 아닌 상태 (e.g., 'confirmed')일 때 
                  "배달 시작" 버튼 표시
                */}
                {order.order_status !== 'shipping' && order.order_status !== 'delivered' && (
                  <button
                    style={styles.startButton}
                    onClick={() => handleStartDelivery(order.order_id)}
                  >
                    배달 시작
                  </button>
                )}

                {/* ✅ [요청사항 반영]
                  'shipping' (배달 중)일 때 "배달 완료" 버튼 표시
                */}
                {order.order_status === 'shipping' && (
                  <button
                    style={styles.completeButton}
                    onClick={() => handleCompleteDelivery(order.order_id)}
                  >
                    배달 완료
                  </button>
                )}
              </div>
            </div>
          ))
        ) : (
          <p>현재 할당된 배달이 없습니다.</p>
        )}
      </div>
    </div>
  );
}

// ================================================================
// 4. Styles (원본 유지)
// ================================================================
// (styles 객체는 원본 코드를 그대로 사용한다고 가정합니다.)
const styles = {
  container: {
    fontFamily: 'Arial, sans-serif',
    maxWidth: '800px',
    margin: '20px auto',
    padding: '20px',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
  },
  title: {
    textAlign: 'center',
    color: '#333',
    borderBottom: '2px solid #eee',
    paddingBottom: '10px',
  },
  driverStatus: {
    padding: '15px',
    backgroundColor: '#fff',
    borderRadius: '6px',
    border: '1px solid #ddd',
    textAlign: 'center',
    fontSize: '1.1em',
    marginBottom: '20px',
  },
  subTitle: {
    color: '#444',
    borderBottom: '1px solid #ccc',
    paddingBottom: '5px',
    marginTop: '30px',
  },
  deliveryListContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
  },
  deliveryItem: {
    backgroundColor: '#fff',
    border: '1px solid #ddd',
    borderRadius: '6px',
    padding: '15px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
    transition: 'all 0.3s ease',
  },
  deliveryItemDelivering: {
    borderLeft: '5px solid #007bff', // '배달 중'일 때 강조
    backgroundColor: '#f0f8ff',
  },
  deliveryHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '10px',
    color: '#555',
  },
  address: {
    fontSize: '1.1em',
    margin: '10px 0',
  },
  itemList: {
    listStyleType: 'disc',
    paddingLeft: '20px',
    margin: '10px 0',
    fontSize: '0.95em',
    color: '#333',
  },
  buttonContainer: {
    marginTop: '15px',
    textAlign: 'right',
  },
  startButton: {
    padding: '10px 15px',
    fontSize: '1em',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    transition: 'background-color 0.3s ease',
  },
  completeButton: {
    padding: '10px 15px',
    fontSize: '1em',
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    transition: 'background-color 0.3s ease',
  },
  // (startButton:hover, completeButton:hover 등은 생략)
};
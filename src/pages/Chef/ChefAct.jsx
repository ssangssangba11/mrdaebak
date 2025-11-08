import React, { useState, useMemo, useEffect } from 'react';
import { supabase } from '../../supabaseClient'; // ✅ Supabase 클라이언트 import (경로 확인)

// ================================================================
// 1. ChefTask 클래스 (비즈니스 로직)
// ================================================================
// ================================================================
// 1. ChefTask 클래스 (비즈니스 로직)
// ================================================================

/**
 * 셰프의 작업을 관리하는 클래스 (Supabase 데이터 핸들링)
 */
class ChefTask {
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
   * ✅ [추가]
   * '(커피 한 잔: 1, 샐러드: 2)' 형태의 문자열을
   * Map 객체(Map<"커피 한 잔", 1>, <"샐러드", 2>)로 파싱합니다.
   * @param {string} optionsStr - "(키: 값, ...)" 형태의 문자열
   * @returns {Map<string, number>} 파싱된 재고 맵
   */
  #parseOptionsString(optionsStr) {
    const map = new Map();
    if (!optionsStr || optionsStr.length <= 2) {
      // 비어있거나 '()' 형태이면 빈 맵 반환
      return map;
    }

    try {
      // 1. 괄호 제거: "(커피: 1, 샐러드: 2)" -> "커피: 1, 샐러드: 2"
      const cleanedStr = optionsStr.slice(1, -1);

      // 2. 쉼표(,) 기준으로 분리: ["커피: 1", " 샐러드: 2"]
      const pairs = cleanedStr.split(',');

      for (const pair of pairs) {
        // 3. 콜론(:) 기준으로 분리 및 공백 제거
        const parts = pair.split(':');
        if (parts.length === 2) {
          const name = parts[0].trim(); // " 샐러드" -> "샐러드"
          const qty = parseInt(parts[1].trim(), 10); // " 2" -> 2

          if (name && !isNaN(qty) && qty > 0) {
            // 4. 맵에 추가 (중복 이름이 있을 경우 합산)
            map.set(name, (map.get(name) || 0) + qty);
          }
        }
      }
    } catch (e) {
      console.error(`[재고 파싱 오류] 문자열: "${optionsStr}"`, e);
    }

    return map;
  }

  /**
   * ✅ [추가]
   * 주문(order) 객체를 받아, 모든 메뉴의 'options'를 순회하며
   * 차감해야 할 총 재고 맵을 생성합니다.
   * @param {object} order - 주문 객체 (setop_data.menu 포함)
   * @returns {Map<string, number>} 차감할 총 재고 맵
   */
  #aggregateStockFromOrder(order) {
    const aggregatedStock = new Map();

    if (!order?.setop_data?.menu) {
      console.warn("주문 객체에 'setop_data.menu'가 없습니다.");
      return aggregatedStock;
    }

    // 주문에 포함된 모든 메뉴 아이템 순회
    for (const item of order.setop_data.menu) {
      // 각 아이템의 options 문자열 파싱
      const itemStock = this.#parseOptionsString(item.options);

      // 파싱된 결과를 총 재고 맵에 합산
      for (const [name, qty] of itemStock.entries()) {
        aggregatedStock.set(
          name,
          (aggregatedStock.get(name) || 0) + qty
        );
      }
    }

    return aggregatedStock;
  }

  /**
   * ✅ [추가]
   * 주문 객체를 받아, 필요한 재고를 집계하고
   * Supabase RPC를 호출하여 재고를 일괄 차감합니다.
   * @param {object} order - 주문 객체
   */
  async deductStock(order) {
    // 1. 주문에서 차감할 총 재고 집계
    const stockMap = this.#aggregateStockFromOrder(order);

    if (stockMap.size === 0) {
      console.log("차감할 재고가 없습니다. (options가 비어있음)");
      return { data: null, error: null };
    }

    // 2. RPC에 보낼 JSON 객체로 변환 (Map -> { "커피 한 잔": 1, "샐러드": 2 })
    const stockUpdatePayload = Object.fromEntries(stockMap);

    console.log("재고 차감 시도:", stockUpdatePayload);

    // 3. Supabase RPC('decrement_stock_items') 호출
    const { data, error } = await this.#supabase.rpc('decrement_stock_items', {
      items_to_decrement: stockUpdatePayload,
    });

    if (error) {
      console.error("Supabase 재고 차감 실패:", error.message);
      return { data: null, error };
    }

    console.log("Supabase 재고 차감 성공:", data);
    return { data, error: null };
  }

  /**
   * ✅ [기존 로직]
   * 완료되지 않은 주문을 오래된 순으로 가져옵니다.
   */
  async fetchPendingOrders() {
    // ... (기존 코드와 동일) ...
    const { data, error } = await this.#supabase
      .from('orders')
      .select('*')
      .eq('finished_cook', false)
      .order('created_at', { ascending: true });

    if (error) {
      console.error("Supabase 주문 조회 실패:", error.message);
      return { data: null, error };
    }
    
    return { data, error: null };
  }

  /**
   * ✅ [기존 로직]
   * 주문의 요리를 완료하고 배달원을 지정합니다.
   */
  async markOrderComplete(orderId, driverId) {
    // ... (기존 코드와 동일) ...
    const { data, error } = await this.#supabase
      .from('orders')
      .update({
        finished_cook: true,
        selected_deliver: driverId,
        order_status: 'shipping'
      })
      .eq('order_id', orderId)
      .select();

    if (error) {
      console.error("Supabase 주문 업데이트 실패:", error.message);
      return { data: null, error };
    }

    return { data: data[0], error: null };
  }
}
// /**
//  * 셰프의 작업을 관리하는 클래스 (Supabase 데이터 핸들링)
//  */
// class ChefTask {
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
//    * ✅ [요청사항]
//    * 완료되지 않은(finished_cook = false) 주문을 
//    * 가장 오래된 순(created_at 오름차순)으로 가져옵니다.
//    */
//   async fetchPendingOrders() {
//     const { data, error } = await this.#supabase
//       .from('orders')
//       .select('*') // 모든 컬럼 가져오기
//       .eq('finished_cook', false) // ✅ 요리 완료 안 됨
//       .order('created_at', { ascending: true }); // ✅ 가장 엣 요소(오래된 것) 먼저

//     if (error) {
//       console.error("Supabase 주문 조회 실패:", error.message);
//       return { data: null, error };
//     }
    
//     return { data, error: null };
//   }

//   /**
//    * ✅ [요청사항]
//    * 주문의 요리를 완료(finished_cook = true)하고,
//    * 배달원을 지정(selected_deliver)하며,
//    * 주문 상태를 'shipping'(배송중)으로 변경합니다.
//    *
//    * @param {string} orderId - 주문 UUID
//    * @param {number} driverId - 배달원 ID (smallint)
//    */
//   async markOrderComplete(orderId, driverId) {
//     const { data, error } = await this.#supabase
//       .from('orders')
//       .update({
//         finished_cook: true,
//         selected_deliver: driverId,
//         order_status: 'shipping' // '배송중' 상태로 변경
//       })
//       .eq('order_id', orderId)
//       .select(); // 업데이트된 데이터를 반환

//     if (error) {
//       console.error("Supabase 주문 업데이트 실패:", error.message);
//       return { data: null, error };
//     }

//     return { data: data[0], error: null }; // 업데이트된 1개 행 반환
//   }
// }

// ================================================================
// 2. Mock Data (배달원)
// ================================================================

// 배달 직원 데이터 (기존 로직 유지, ID를 smallint에 맞춰 숫자로 변경)
const mockDrivers = [
  { id: 1, name: '김배달', status: 'busy' },
  { id: 2, name: '이신속', status: 'available' },
  { id: 3, name: '박총알', status: 'available' },
  { id: 4, name: '최기사', status: 'busy' },
  { id: 5, name: '최기사', status: 'busy' },
];

// ================================================================
// 3. ChefAct 컴포넌트 (UI 인터페이스)
// ================================================================

/**
 * 셰프용 주문 관리 페이지 컴포넌트 (UI 렌더링 담당)
 */
export default function ChefAct() {
  // ✅ [수정] orders는 DB에서, drivers는 mock 데이터 사용
  const [orders, setOrders] = useState([]);
  const [drivers, setDrivers] = useState(mockDrivers);
  const [showModal, setShowModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null); // 모달에 띄울 주문
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // ✅ [수정] ChefTask 클래스 인스턴스 생성 (useMemo로 1회만 생성)
  const chefTask = useMemo(() => new ChefTask(supabase), []);

  // ✅ [수정] 컴포넌트 마운트 시 Supabase에서 주문 데이터 로드
  useEffect(() => {
    loadOrders();
  }, [chefTask]); // chefTask 인스턴스가 준비되면 실행

  /**
   * Supabase에서 주문을 비동기 로드하는 함수
   */
  async function loadOrders() {
    setIsLoading(true);
    setError(null);
    
    const { data, error } = await chefTask.fetchPendingOrders();
    
    if (error) {
      setError(error.message);
    } else {
      setOrders(data);
    }
    setIsLoading(false);
  }

  // "요리 완료" 버튼 클릭 핸들러 (기존과 동일)
  const handleCookingComplete = (order) => {
    setSelectedOrder(order);
    setShowModal(true);
  };

  // 모달 닫기 핸들러 (기존과 동일)
  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedOrder(null);
  };

  /**
   * ✅ [수정] "배달 지정" 완료 및 모달 닫기 핸들러
   * (Supabase 업데이트 로직 추가)
   */
  /**
   * ✅ [수정] "배달 지정" 완료 및 모달 닫기 핸들러
   * (Supabase 재고 차감 로직 추가)
   */
  const handleAssignDriver = async (driver) => {
    if (!selectedOrder || !driver) return;

    // 1. ✅ [추가] Supabase에 재고 차감 요청 (먼저 실행)
    const { error: stockError } = await chefTask.deductStock(selectedOrder);

    if (stockError) {
      // 재고 차감 실패 시, 주문 완료 처리를 중단
      alert(`[재고 차감 실패] ${stockError.message}\n\n주문 완료 처리를 중단합니다. 관리자에게 문의하세요.`);
      return;
    }

    console.log(
      `[주문 ${selectedOrder.order_id}] 재고 차감 성공.`
    );

    // 2. [기존] Supabase에 주문 완료 업데이트 요청
    const { data: updatedOrder, error: completeError } = await chefTask.markOrderComplete(
      selectedOrder.order_id,
      driver.id
    );

    if (completeError) {
      alert(`주문 업데이트 실패: ${completeError.message}`);
      
      // [!!!중요!!!]
      // 재고는 차감됐는데 주문 완료에 실패한 치명적인 상황입니다.
      // 실제 서비스에서는 이럴 때 차감된 재고를 다시 더하는 '롤백' 로직이 필요합니다.
      // (지금은 간단히 알림만 처리합니다)
      console.error(
        `[CRITICAL ERROR] 주문 ${selectedOrder.order_id}: 재고는 차감되었으나 주문 완료 처리에 실패했습니다. 수동 확인이 필요합니다.`
      );
      return;
    }

    console.log(
      `[주문 ${updatedOrder.order_id}] -> [직원 ${driver.name}] 배달 지정 완료.`
    );

    // 3. [기존] 셰프 UI에서 완료된 주문 즉시 제거
    setOrders((prevOrders) =>
      prevOrders.filter((o) => o.order_id !== selectedOrder.order_id)
    );

    // 4. [기존] 해당 직원의 상태를 'busy'로 변경
    setDrivers((prevDrivers) =>
      prevDrivers.map((d) =>
        d.id === driver.id ? { ...d, status: 'busy' } : d
      )
    );

    // 5. [기존] 모달 닫기
    handleCloseModal();
  };
  // const handleAssignDriver = async (driver) => {
  //   if (!selectedOrder || !driver) return;
    
  //   // 1. Supabase에 업데이트 요청 (OOP)
  //   const { data: updatedOrder, error } = await chefTask.markOrderComplete(
  //     selectedOrder.order_id,
  //     driver.id
  //   );

  //   if (error) {
  //     alert(`주문 업데이트 실패: ${error.message}`);
  //     return;
  //   }

  //   console.log(
  //     `[주문 ${updatedOrder.order_id}] -> [직원 ${driver.name}] 배달 지정 완료.`
  //   );

  //   // 2. (기존 로직) 셰프 UI에서 완료된 주문 즉시 제거
  //   setOrders((prevOrders) =>
  //     prevOrders.filter((o) => o.order_id !== selectedOrder.order_id)
  //   );

  //   // 3. (기존 로직) 해당 직원의 상태를 'busy'로 변경
  //   setDrivers((prevDrivers) =>
  //     prevDrivers.map((d) =>
  //       d.id === driver.id ? { ...d, status: 'busy' } : d
  //     )
  //   );

  //   // 4. 모달 닫기
  //   handleCloseModal();
  // };
  
  // --- 렌더링 로직 ---

  if (isLoading) {
    return <div style={styles.container}><h1>주문 로딩 중...</h1></div>;
  }
  
  if (error) {
    return <div style={styles.container}>
      <h1 style={{color: 'red'}}>오류 발생: {error}</h1>
      <button onClick={loadOrders}>재시도</button>
    </div>;
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>셰프 조리대 (시급한 순)</h1>
      
      {orders.length === 0 && !isLoading && (
        <p>대기 중인 주문이 없습니다.</p>
      )}

      <div style={styles.orderListContainer}>
        {/* ✅ [수정] 정렬된 Supabase 데이터를 순회 */}
        {orders.map((order) => (
          <div key={order.order_id} style={styles.orderItem}>
            <div style={styles.orderHeader}>
              <strong>주문 번호: {order.order_id.substring(0, 8)}...</strong>
              <span>({new Date(order.created_at).toLocaleTimeString()})</span>
            </div>
            
            {/* ✅ [수정] setop_data.menu 내부를 순회 */}
            <ul style={styles.itemList}>
              {order.setop_data.menu.map((item, index) => (
                <li key={index}>
                  {item.menuName} | {item.serviceName}
                  <small style={{ color: '#555' }}> ({item.options})</small>
                </li>
              ))}
            </ul>
            
            <button
              style={styles.completeButton}
              onClick={() => handleCookingComplete(order)}
            >
              요리 완료
            </button>
          </div>
        ))}
      </div>

      {/* "배달직원 지정 모달" (기존과 동일) */}
      {showModal && (
        <AssignDriverModal
          order={selectedOrder}
          drivers={drivers}
          onAssign={handleAssignDriver}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
}

// ================================================================
// 4. AssignDriverModal 컴포넌트 (UI)
// ================================================================

/**
 * 배달 직원 지정 모달 컴포넌트 (기존 코드 재사용)
 */
function AssignDriverModal({ order, drivers, onAssign, onClose }) {
  // "일이 없는 직원" (available)이 최상위에 오도록 정렬합니다.
  const sortedDrivers = useMemo(() => {
    return [...drivers].sort((a, b) => {
      if (a.status === 'available' && b.status !== 'available') return -1;
      if (b.status === 'available' && a.status !== 'available') return 1;
      return a.id - b.id; // ID(숫자) 기준 정렬
    });
  }, [drivers]);

  return (
    // 모달 오버레이
    <div style={styles.modalOverlay} onClick={onClose}>
      {/* 모달 컨텐츠 (이벤트 버블링 중단) */}
      <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <h2>배달 직원 지정</h2>
        <p>
          <strong>주문 {order.order_id.substring(0, 8)}...</strong>의 배달을 지정합니다.
        </p>
        <p>(* 일이 없는 직원이 상단에 표시됩니다.)</p>

        <div style={styles.driverList}>
          {sortedDrivers.map((driver) => (
            <div key={driver.id} style={styles.driverItem}>
              <span>
                {driver.name} (
                <span
                  style={
                    driver.status === 'available'
                      ? styles.statusAvailable
                      : styles.statusBusy
                  }
                >
                  {driver.status === 'available' ? '대기중' : '배달중'}
                </span>
                )
              </span>
              <button
                onClick={() => onAssign(driver)}
                disabled={driver.status !== 'available'} // 대기중인 직원만 지정 가능
                style={styles.assignButton}
              >
                지정
              </button>
            </div>
          ))}
        </div>

        <button style={styles.closeButton} onClick={onClose}>
          닫기
        </button>
      </div>
    </div>
  );
}

// ================================================================
// 5. 스타일 (기존과 동일)
// ================================================================
const styles = {
  container: {
    fontFamily: 'sans-serif',
    padding: '20px',
  },
  title: {
    borderBottom: '2px solid #333',
    paddingBottom: '10px',
  },
  orderListContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
  },
  orderItem: {
    border: '1px solid #ccc',
    borderRadius: '8px',
    padding: '16px',
    backgroundColor: '#f9f9f9',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  orderHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '1.1em',
    marginBottom: '10px',
  },
  itemList: {
    paddingLeft: '20px',
  },
  completeButton: {
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    padding: '10px 15px',
    borderRadius: '5px',
    cursor: 'pointer',
    width: '100%',
    marginTop: '10px',
    fontSize: '1em',
  },
  // 모달 스타일
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContent: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '8px',
    width: '400px',
    maxWidth: '90%',
    boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
  },
  driverList: {
    maxHeight: '200px',
    overflowY: 'auto',
    border: '1px solid #eee',
    borderRadius: '5px',
    padding: '10px',
    marginBottom: '15px',
  },
  driverItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '8px 0',
    borderBottom: '1px solid #f0f0f0',
  },
  statusAvailable: {
    color: 'green',
    fontWeight: 'bold',
  },
  statusBusy: {
    color: 'red',
  },
  assignButton: {
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    padding: '5px 10px',
    borderRadius: '5px',
    cursor: 'pointer',
  },
  closeButton: {
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    padding: '10px 15px',
    borderRadius: '5px',
    cursor: 'pointer',
    width: '100%',
    marginTop: '10px',
  },
};
// import React, { useState, useMemo } from 'react';

// // 1. Mock Data: 실제로는 DB에서 가져올 데이터입니다.

// // 주문 데이터
// // timestamp가 낮을수록 '오래된' (시급한) 주문입니다.
// const mockOrders = [
//   {
//     id: 'O-1002',
//     timestamp: 1700000002000, // 더 나중 시간
//     items: ['프렌치 디너 x 1', '스테이크 (추가) x 1'],
//   },
//   {
//     id: 'O-1001',
//     timestamp: 1700000001000, // 가장 오래된 시간
//     items: ['발렌타인 디너 x 1', '와인 한 병 (추가) x 1'],
//   },
//   {
//     id: 'O-1003',
//     timestamp: 1700000003000, // 가장 최신 시간
//     items: ['잉글리시 디너 x 2'],
//   },
// ];

// // 배달 직원 데이터
// const mockDrivers = [
//   { id: 'D-01', name: '김배달', status: 'busy' }, // 바쁨
//   { id: 'D-02', name: '이신속', status: 'available' }, // 가능
//   { id: 'D-03', name: '박총알', status: 'available' }, // 가능
//   { id: 'D-04', name: '최기사', status: 'busy' }, // 바쁨
// ];

// /**
//  * 셰프용 주문 관리 페이지 컴포넌트
//  */
// export default function ChefAct() {
//   const [orders, setOrders] = useState(mockOrders);
//   const [drivers, setDrivers] = useState(mockDrivers);
//   const [showModal, setShowModal] = useState(false);
//   const [selectedOrder, setSelectedOrder] = useState(null); // 모달에 띄울 주문

//   // "시급한" (오래된) 주문이 위로 오도록 정렬합니다.
//   // useMemo를 사용해 orders 상태가 바뀔 때만 정렬을 다시 실행합니다.
//   const sortedOrders = useMemo(() => {
//     return [...orders].sort((a, b) => a.timestamp - b.timestamp);
//   }, [orders]);

//   // "요리 완료" 버튼 클릭 핸들러
//   const handleCookingComplete = (order) => {
//     setSelectedOrder(order); // 모달에 표시할 주문 선택
//     setShowModal(true); // 모달 띄우기
//   };

//   // 모달 닫기 핸들러
//   const handleCloseModal = () => {
//     setShowModal(false);
//     setSelectedOrder(null);
//   };

//   // "배달 지정" 완료 및 모달 닫기 핸들러
//   const handleAssignDriver = (driver) => {
//     console.log(
//       `[주문 ${selectedOrder.id}] -> [직원 ${driver.name}] 배달 지정 완료.`
//     );

//     // 1. (DB 대신) 셰프 UI에서 완료된 주문 제거
//     setOrders((prevOrders) =>
//       prevOrders.filter((o) => o.id !== selectedOrder.id)
//     );

//     // 2. (DB 대신) 해당 직원의 상태를 'busy'로 변경
//     setDrivers((prevDrivers) =>
//       prevDrivers.map((d) =>
//         d.id === driver.id ? { ...d, status: 'busy' } : d
//       )
//     );

//     // 3. 모달 닫기
//     handleCloseModal();
//   };

//   return (
//     <div style={styles.container}>
//       <h1 style={styles.title}>셰프 조리대 (시급한 순)</h1>
//       <div style={styles.orderListContainer}>
//         {/* 정렬된 주문 목록을 순회 */}
//         {sortedOrders.map((order) => (
//           // "div 덩어리"
//           <div key={order.id} style={styles.orderItem}>
//             <div style={styles.orderHeader}>
//               <strong>주문 번호: {order.id}</strong>
//               <span>({new Date(order.timestamp).toLocaleTimeString()})</span>
//             </div>
//             <ul style={styles.itemList}>
//               {order.items.map((item, index) => (
//                 <li key={index}>{item}</li>
//               ))}
//             </ul>
//             <button
//               style={styles.completeButton}
//               onClick={() => handleCookingComplete(order)}
//             >
//               요리 완료
//             </button>
//           </div>
//         ))}
//       </div>

//       {/* "배달직원 지정 모달" */}
//       {showModal && (
//         <AssignDriverModal
//           order={selectedOrder}
//           drivers={drivers}
//           onAssign={handleAssignDriver}
//           onClose={handleCloseModal}
//         />
//       )}
//     </div>
//   );
// }

// /**
//  * 배달 직원 지정 모달 컴포넌트
//  */
// function AssignDriverModal({ order, drivers, onAssign, onClose }) {
//   // "일이 없는 직원" (available)이 최상위에 오도록 정렬합니다.
//   const sortedDrivers = useMemo(() => {
//     return [...drivers].sort((a, b) => {
//       // a가 'available'이고 b가 'busy'이면, a를 위로 (음수 반환)
//       if (a.status === 'available' && b.status !== 'available') return -1;
//       // b가 'available'이고 a가 'busy'이면, b를 위로 (양수 반환)
//       if (b.status === 'available' && a.status !== 'available') return 1;
//       // 둘 다 'available'이거나 둘 다 'busy'이면, 기본 순서(id) 유지
//       return a.id.localeCompare(b.id);
//     });
//   }, [drivers]);

//   return (
//     // 모달 오버레이
//     <div style={styles.modalOverlay} onClick={onClose}>
//       {/* 모달 컨텐츠 (이벤트 버블링 중단) */}
//       <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
//         <h2>배달 직원 지정</h2>
//         <p>
//           <strong>주문 {order.id}</strong>의 배달을 지정합니다.
//         </p>
//         <p>(* 일이 없는 직원이 상단에 표시됩니다.)</p>

//         <div style={styles.driverList}>
//           {sortedDrivers.map((driver) => (
//             <div key={driver.id} style={styles.driverItem}>
//               <span>
//                 {driver.name} (
//                 <span
//                   style={
//                     driver.status === 'available'
//                       ? styles.statusAvailable
//                       : styles.statusBusy
//                   }
//                 >
//                   {driver.status === 'available' ? '대기중' : '배달중'}
//                 </span>
//                 )
//               </span>
//               <button
//                 onClick={() => onAssign(driver)}
//                 disabled={driver.status !== 'available'} // 대기중인 직원만 지정 가능
//                 style={styles.assignButton}
//               >
//                 지정
//               </button>
//             </div>
//           ))}
//         </div>

//         <button style={styles.closeButton} onClick={onClose}>
//           닫기
//         </button>
//       </div>
//     </div>
//   );
// }

// // 간단한 스타일 객체
// const styles = {
//   container: {
//     fontFamily: 'sans-serif',
//     padding: '20px',
//   },
//   title: {
//     borderBottom: '2px solid #333',
//     paddingBottom: '10px',
//   },
//   orderListContainer: {
//     display: 'flex',
//     flexDirection: 'column',
//     gap: '15px',
//   },
//   orderItem: {
//     border: '1px solid #ccc',
//     borderRadius: '8px',
//     padding: '16px',
//     backgroundColor: '#f9f9f9',
//     boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
//   },
//   orderHeader: {
//     display: 'flex',
//     justifyContent: 'space-between',
//     fontSize: '1.1em',
//     marginBottom: '10px',
//   },
//   itemList: {
//     paddingLeft: '20px',
//   },
//   completeButton: {
//     backgroundColor: '#28a745',
//     color: 'white',
//     border: 'none',
//     padding: '10px 15px',
//     borderRadius: '5px',
//     cursor: 'pointer',
//     width: '100%',
//     marginTop: '10px',
//     fontSize: '1em',
//   },
//   // 모달 스타일
//   modalOverlay: {
//     position: 'fixed',
//     top: 0,
//     left: 0,
//     width: '100%',
//     height: '100%',
//     backgroundColor: 'rgba(0, 0, 0, 0.6)',
//     display: 'flex',
//     justifyContent: 'center',
//     alignItems: 'center',
//     zIndex: 1000,
//   },
//   modalContent: {
//     backgroundColor: 'white',
//     padding: '20px',
//     borderRadius: '8px',
//     width: '400px',
//     maxWidth: '90%',
//     boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
//   },
//   driverList: {
//     maxHeight: '200px',
//     overflowY: 'auto',
//     border: '1px solid #eee',
//     borderRadius: '5px',
//     padding: '10px',
//     marginBottom: '15px',
//   },
//   driverItem: {
//     display: 'flex',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     padding: '8px 0',
//     borderBottom: '1px solid #f0f0f0',
//   },
//   statusAvailable: {
//     color: 'green',
//     fontWeight: 'bold',
//   },
//   statusBusy: {
//     color: 'red',
//   },
//   assignButton: {
//     backgroundColor: '#007bff',
//     color: 'white',
//     border: 'none',
//     padding: '5px 10px',
//     borderRadius: '5px',
//     cursor: 'pointer',
//   },
//   closeButton: {
//     backgroundColor: '#6c757d',
//     color: 'white',
//     border: 'none',
//     padding: '10px 15px',
//     borderRadius: '5px',
//     cursor: 'pointer',
//     width: '100%',
//     marginTop: '10px',
//   },
// };

import { ChefTask, DeliverTask, getStatusText } from "../DB/OrderedDB";
import React, { useState, useMemo, useEffect } from 'react';
import { supabase } from '../../Server'; // ✅ Supabase 클라이언트 import (경로 확인)
import { mockDrivers } from "../DB/OrderedDB";

export function ChefAct() {
  // ✅ [수정] orders는 DB에서, drivers는 mock 데이터 사용
  const [orders, setOrders] = useState([]);
  const [drivers, setDrivers] = useState(mockDrivers);
  const [showModal, setShowModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null); // 모달에 띄울 주문
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stockList, setStockList] = useState([]);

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
    
    // 병렬로 요청 (주문 목록 가져오기 & 재고 목록 가져오기)
    const [ordersResult, stockResult] = await Promise.all([
      chefTask.fetchPendingOrders(),
      chefTask.fetchCurrentStock() // 위에서 만든 함수 호출
    ]);

    // 1. 주문 데이터 처리
    if (ordersResult.error) {
      setError(ordersResult.error.message);
    } else {
      setOrders(ordersResult.data);
    }

    // 2. 재고 데이터 처리
    if (stockResult.data) {
      setStockList(stockResult.data);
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

  if (isLoading) {
    return <div style={chefui_styles.container}><h1>주문 로딩 중...</h1></div>;
  }
  
  if (error) {
    return <div style={chefui_styles.container}>
      <h1 style={{color: 'red'}}>오류 발생: {error}</h1>
      <button onClick={loadOrders}>재시도</button>
    </div>;
  }

  return (
    <div style={chefui_styles.container}>
      <h1 style={chefui_styles.title}>셰프 조리대 (시급한 순)</h1>
      
      {orders.length === 0 && !isLoading && (
        <p>대기 중인 주문이 없습니다.</p>
      )}

      <div style={chefui_styles.orderListContainer}>
        {/* ✅ [수정] 정렬된 Supabase 데이터를 순회 */}
        {orders.map((order) => (
          <div key={order.order_id} style={chefui_styles.orderItem}>
            <div style={chefui_styles.orderHeader}>
              <strong>주문 번호: {order.order_id.substring(0, 8)}...</strong>
              <span>({new Date(order.created_at).toLocaleTimeString()})</span>
            </div>
            
            {/* ✅ [수정] setop_data.menu 내부를 순회 */}
            <ul style={chefui_styles.itemList}>
              {order.setop_data.menu.map((item, index) => (
                <li key={index}>
                  {item.menuName} | {item.serviceName}
                  <small style={{ color: '#555' }}> ({item.options})</small>
                </li>
              ))}
            </ul>
            
            <button
              style={chefui_styles.completeButton}
              onClick={() => handleCookingComplete(order)}
            >
              요리 완료
            </button>
          </div>
        ))}
      </div>
      
      <h1 style={chefui_styles.title}>셰프 조리대</h1>

      {/* ✅ [추가] 재고 현황 테이블 (간단한 스타일 적용) */}
      <div style={{ marginBottom: '20px', padding: '10px', backgroundColor: '#f9f9f9', borderRadius: '8px' }}>
        <h3>📦 현재 재고 현황</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #ddd', textAlign: 'left' }}>
              <th style={{ padding: '8px' }}>메뉴명</th>
              <th style={{ padding: '8px' }}>남은 수량</th>
            </tr>
          </thead>
          <tbody>
            {stockList.length > 0 ? (
              stockList.map((item, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '8px' }}>{item.name}</td>
                  <td style={{ padding: '8px', fontWeight: 'bold', color: item.stock < 5 ? 'red' : 'black' }}>
                    {item.stock}개
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="2" style={{ padding: '8px' }}>재고 정보가 없습니다.</td></tr>
            )}
          </tbody>
        </table>
        {/* 재고 새로고침 버튼 (선택 사항) */}
        <button onClick={loadOrders} style={{ marginTop: '10px', padding: '5px 10px' }}>
          새로고침
        </button>
      </div>
      
      <hr style={{ margin: '20px 0' }} />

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
    <div style={chefui_styles.modalOverlay} onClick={onClose}>
      {/* 모달 컨텐츠 (이벤트 버블링 중단) */}
      <div style={chefui_styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <h2>배달 직원 지정</h2>
        <p>
          <strong>주문 {order.order_id.substring(0, 8)}...</strong>의 배달을 지정합니다.
        </p>
        <p>(* 일이 없는 직원이 상단에 표시됩니다.)</p>

        <div style={chefui_styles.driverList}>
          {sortedDrivers.map((driver) => (
            <div key={driver.id} style={chefui_styles.driverItem}>
              <span>
                {driver.name} (
                <span
                  style={
                    driver.status === 'available'
                      ? chefui_styles.statusAvailable
                      : chefui_styles.statusBusy
                  }
                >
                  {driver.status === 'available' ? '대기중' : '배달중'}
                </span>
                )
              </span>
              <button
                onClick={() => onAssign(driver)}
                disabled={driver.status !== 'available'} // 대기중인 직원만 지정 가능
                style={chefui_styles.assignButton}
              >
                지정
              </button>
            </div>
          ))}
        </div>

        <button style={chefui_styles.closeButton} onClick={onClose}>
          닫기
        </button>
      </div>
    </div>
  );
}

// ================================================================
// 5. 스타일 (기존과 동일)
// ================================================================
const chefui_styles = {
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
export function DeliverAct() {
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
   * ✅ [요청 변수: DB의 order_status로 대체함)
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
    return <div style={deliver_ui_styles.container}><h1>배달 목록 로딩 중...</h1></div>;
  }
  
  if (error) {
    return <div style={deliver_ui_styles.container}>
      <h1 style={{color: 'red'}}>오류 발생: {error}</h1>
      <button onClick={loadAssignedOrders}>재시도</button>
    </div>;
  }

  return (
    <div style={deliver_ui_styles.container}>
      <h1 style={deliver_ui_styles.title}>{driverInfo.name}님 (배달 페이지)</h1>
      <div style={deliver_ui_styles.driverStatus}>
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

      <h2 style={deliver_ui_styles.subTitle}>할당된 배달 (시급한 순)</h2>
      <div style={deliver_ui_styles.deliveryListContainer}>
        {/* ✅ [수정] DB에서 가져온 assignedOrders 사용 */}
        {assignedOrders.length > 0 ? (
          assignedOrders.map((order) => (
            <div
              key={order.order_id}
              style={
                order.order_status === 'shipping'
                  ? { ...deliver_ui_styles.deliveryItem, ...deliver_ui_styles.deliveryItemDelivering }
                  : deliver_ui_styles.deliveryItem
              }
            >
              <div style={deliver_ui_styles.deliveryHeader}>
                <strong>주문 번호: {order.order_id.substring(0, 8)}...</strong>
                <span>(접수: {new Date(order.created_at).toLocaleTimeString()})</span>
              </div>
              
              {/* ✅ [수정] DB의 setop_data에서 주소와 메뉴 항목 추출 */}
              <p style={deliver_ui_styles.address}>
                <strong>배달지:</strong> {order.setop_data?.address || '주소 정보 없음'}
              </p>
              <ul style={deliver_ui_styles.itemList}>
                {order.setop_data.menu.map((item, index) => (
                   <li key={index}>
                     {item.menuName} | {item.serviceName}
                     <small style={{ color: '#555' }}> ({item.options})</small>
                   </li>
                ))}
              </ul>

              <div style={deliver_ui_styles.buttonContainer}>
                {/* ✅ [요청사항 반영] 
                  'shipping'도 아니고 'delivered'도 아닌 상태 (e.g., 'confirmed')일 때 
                  "배달 시작" 버튼 표시
                */}
                {order.order_status == 'confirmed' && (
                  <button
                    style={deliver_ui_styles.startButton}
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
                    style={deliver_ui_styles.completeButton}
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
// 4. deliver_ui_Styles (원본 유지)
// ================================================================
// (deliver_ui_styles 객체는 원본 코드를 그대로 사용한다고 가정합니다.)
const deliver_ui_styles = {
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
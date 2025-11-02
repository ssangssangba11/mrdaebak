import React, { useState, useMemo } from 'react';

// 1. Mock Data: 실제로는 DB에서 가져올 데이터입니다.

// 주문 데이터
// timestamp가 낮을수록 '오래된' (시급한) 주문입니다.
const mockOrders = [
  {
    id: 'O-1002',
    timestamp: 1700000002000, // 더 나중 시간
    items: ['프렌치 디너 x 1', '스테이크 (추가) x 1'],
  },
  {
    id: 'O-1001',
    timestamp: 1700000001000, // 가장 오래된 시간
    items: ['발렌타인 디너 x 1', '와인 한 병 (추가) x 1'],
  },
  {
    id: 'O-1003',
    timestamp: 1700000003000, // 가장 최신 시간
    items: ['잉글리시 디너 x 2'],
  },
];

// 배달 직원 데이터
const mockDrivers = [
  { id: 'D-01', name: '김배달', status: 'busy' }, // 바쁨
  { id: 'D-02', name: '이신속', status: 'available' }, // 가능
  { id: 'D-03', name: '박총알', status: 'available' }, // 가능
  { id: 'D-04', name: '최기사', status: 'busy' }, // 바쁨
];

/**
 * 셰프용 주문 관리 페이지 컴포넌트
 */
export default function ChefTask() {
  const [orders, setOrders] = useState(mockOrders);
  const [drivers, setDrivers] = useState(mockDrivers);
  const [showModal, setShowModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null); // 모달에 띄울 주문

  // "시급한" (오래된) 주문이 위로 오도록 정렬합니다.
  // useMemo를 사용해 orders 상태가 바뀔 때만 정렬을 다시 실행합니다.
  const sortedOrders = useMemo(() => {
    return [...orders].sort((a, b) => a.timestamp - b.timestamp);
  }, [orders]);

  // "요리 완료" 버튼 클릭 핸들러
  const handleCookingComplete = (order) => {
    setSelectedOrder(order); // 모달에 표시할 주문 선택
    setShowModal(true); // 모달 띄우기
  };

  // 모달 닫기 핸들러
  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedOrder(null);
  };

  // "배달 지정" 완료 및 모달 닫기 핸들러
  const handleAssignDriver = (driver) => {
    console.log(
      `[주문 ${selectedOrder.id}] -> [직원 ${driver.name}] 배달 지정 완료.`
    );

    // 1. (DB 대신) 셰프 UI에서 완료된 주문 제거
    setOrders((prevOrders) =>
      prevOrders.filter((o) => o.id !== selectedOrder.id)
    );

    // 2. (DB 대신) 해당 직원의 상태를 'busy'로 변경
    setDrivers((prevDrivers) =>
      prevDrivers.map((d) =>
        d.id === driver.id ? { ...d, status: 'busy' } : d
      )
    );

    // 3. 모달 닫기
    handleCloseModal();
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>셰프 조리대 (시급한 순)</h1>
      <div style={styles.orderListContainer}>
        {/* 정렬된 주문 목록을 순회 */}
        {sortedOrders.map((order) => (
          // "div 덩어리"
          <div key={order.id} style={styles.orderItem}>
            <div style={styles.orderHeader}>
              <strong>주문 번호: {order.id}</strong>
              <span>({new Date(order.timestamp).toLocaleTimeString()})</span>
            </div>
            <ul style={styles.itemList}>
              {order.items.map((item, index) => (
                <li key={index}>{item}</li>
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

      {/* "배달직원 지정 모달" */}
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

/**
 * 배달 직원 지정 모달 컴포넌트
 */
function AssignDriverModal({ order, drivers, onAssign, onClose }) {
  // "일이 없는 직원" (available)이 최상위에 오도록 정렬합니다.
  const sortedDrivers = useMemo(() => {
    return [...drivers].sort((a, b) => {
      // a가 'available'이고 b가 'busy'이면, a를 위로 (음수 반환)
      if (a.status === 'available' && b.status !== 'available') return -1;
      // b가 'available'이고 a가 'busy'이면, b를 위로 (양수 반환)
      if (b.status === 'available' && a.status !== 'available') return 1;
      // 둘 다 'available'이거나 둘 다 'busy'이면, 기본 순서(id) 유지
      return a.id.localeCompare(b.id);
    });
  }, [drivers]);

  return (
    // 모달 오버레이
    <div style={styles.modalOverlay} onClick={onClose}>
      {/* 모달 컨텐츠 (이벤트 버블링 중단) */}
      <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <h2>배달 직원 지정</h2>
        <p>
          <strong>주문 {order.id}</strong>의 배달을 지정합니다.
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

// 간단한 스타일 객체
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

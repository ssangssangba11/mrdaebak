import React, { useState, useMemo } from 'react';

// 1. Mock Data: 실제로는 DB에서 가져올 데이터입니다.

// (가상) 현재 로그인한 배달 직원의 정보
const mockDriverInfo = {
  id: 'D-02',
  name: '이신속',
  nowDelivery: 1, // 현재 진행 중인 배달 건수
  availableDeliver: 3, // 최대 동시 배달 가능 건수
};

// (가상) '이신속' 직원에게 할당된 배달 목록
const mockAssignedDeliveries = [
  {
    id: 'O-1002',
    timestamp: 1700000002000, // 셰프가 2초에 완료
    address: '서울시 강남구 테헤란로 123',
    items: ['프렌치 디너 x 1', '스테이크 (추가) x 1'],
    status: 'pending', // 'pending' (배달 대기), 'delivering' (배달 중)
  },
  {
    id: 'O-1001',
    timestamp: 1700000001000, // 셰프가 1초에 완료 (더 시급함)
    address: '서울시 서초구 반포대로 456',
    items: ['발렌타인 디너 x 1', '와인 한 병 (추가) x 1'],
    status: 'delivering', // 이미 시작한 배달
  },
];

/**
 * 배달 직원용 배달 관리 페이지
 */
export default function DriverTask() {
  // '이신속' 드라이버의 상태
  const [driver, setDriver] = useState(mockDriverInfo);
  // '이신속'에게 할당된 배달 목록
  const [deliveries, setDeliveries] = useState(mockAssignedDeliveries);

  // "시급한" (오래된/셰프가 빨리 완료한) 주문이 위로 오도록 정렬
  const sortedDeliveries = useMemo(() => {
    return [...deliveries].sort((a, b) => a.timestamp - b.timestamp);
  }, [deliveries]);

  /**
   * (요청 함수: check_deliver)
   * "배달 시작" 버튼 클릭 시
   */
  const handleStartDelivery = (deliveryId) => {
    // 1. 배달 목록(deliveries)에서 해당 건의 status를 'delivering'으로 변경
    setDeliveries((prevDeliveries) =>
      prevDeliveries.map((delivery) =>
        delivery.id === deliveryId
          ? { ...delivery, status: 'delivering' }
          : delivery
      )
    );

    // 2. (만약 status가 'pending'이었을 때만) 드라이버의 현재 배달 건수(nowDelivery) 증가
    // (이 예제에서는 'delivering'으로 상태만 바꿈. 
    // mockAssignedDeliveries에 이미 'delivering'이 포함되어 있어 
    // driver.nowDelivery(1)와 숫자가 맞다고 가정)
    
    // 만약 'pending' -> 'delivering'일 때만 카운트를 올려야 한다면,
    // const targetDelivery = deliveries.find(d => d.id === deliveryId);
    // if (targetDelivery && targetDelivery.status === 'pending') {
    //   setDriver(prev => ({ ...prev, nowDelivery: prev.nowDelivery + 1 }));
    // }

    console.log(`[주문 ${deliveryId}] 배달 시작. (isStarted = true)`);
  };

  /**
   * (요청 함수: complete_deliver)
   * "배달 완료" 버튼 클릭 시
   */
  const handleCompleteDelivery = (deliveryId) => {
    // 1. 배달 목록에서 해당 건을 제거 ("가려짐")
    setDeliveries((prevDeliveries) =>
      prevDeliveries.filter((delivery) => delivery.id !== deliveryId)
    );

    // 2. 드라이버의 현재 배달 건수(nowDelivery) 감소
    setDriver((prevDriver) => ({
      ...prevDriver,
      nowDelivery: Math.max(0, prevDriver.nowDelivery - 1),
    }));

    console.log(`[주문 ${deliveryId}] 배달 완료. DB 상태 전환.`);
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>{driver.name}님 (배달 페이지)</h1>
      <div style={styles.driverStatus}>
        <span>
          현재 배달: <strong>{driver.nowDelivery}</strong> 건 / 최대{' '}
          {driver.availableDeliver} 건
        </span>
      </div>

      <h2 style={styles.subTitle}>할당된 배달 (시급한 순)</h2>
      <div style={styles.deliveryListContainer}>
        {sortedDeliveries.length > 0 ? (
          sortedDeliveries.map((delivery) => (
            // "div 덩어리"
            <div
              key={delivery.id}
              style={
                delivery.status === 'delivering'
                  ? { ...styles.deliveryItem, ...styles.deliveryItemDelivering }
                  : styles.deliveryItem
              }
            >
              <div style={styles.deliveryHeader}>
                <strong>주문 번호: {delivery.id}</strong>
                <span>(접수: {new Date(delivery.timestamp).toLocaleTimeString()})</span>
              </div>
              <p style={styles.address}>
                <strong>배달지:</strong> {delivery.address}
              </p>
              <ul style={styles.itemList}>
                {delivery.items.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>

              <div style={styles.buttonContainer}>
                {/* 1. 상태가 'pending' (배달 대기)일 때 "배달 시작" 버튼 표시 */}
                {delivery.status === 'pending' && (
                  <button
                    style={styles.startButton}
                    onClick={() => handleStartDelivery(delivery.id)}
                  >
                    배달 시작
                  </button>
                )}

                {/* 2. 상태가 'delivering' (배달 중)일 때 "배달 완료" 버튼 표시 */}
                {delivery.status === 'delivering' && (
                  <button
                    style={styles.completeButton}
                    onClick={() => handleCompleteDelivery(delivery.id)}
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
  driverStatus: {
    padding: '10px',
    backgroundColor: '#eef',
    borderRadius: '5px',
    marginBottom: '20px',
    fontSize: '1.1em',
  },
  subTitle: {
    marginTop: '30px',
  },
  deliveryListContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
  },
  deliveryItem: {
    border: '1px solid #ccc',
    borderRadius: '8px',
    padding: '16px',
    backgroundColor: '#f9f9f9',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  deliveryItemDelivering: {
    borderColor: '#007bff', // 배달 중인 항목은 파란색 테두리
    borderWidth: '2px',
    backgroundColor: '#f0f6ff',
  },
  deliveryHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '1.1em',
    marginBottom: '10px',
  },
  address: {
    margin: '10px 0',
    paddingBottom: '10px',
    borderBottom: '1px solid #eee',
  },
  itemList: {
    paddingLeft: '20px',
  },
  buttonContainer: {
    display: 'flex',
    gap: '10px',
    marginTop: '15px',
  },
  startButton: {
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    padding: '10px 15px',
    borderRadius: '5px',
    cursor: 'pointer',
    width: '100%',
    fontSize: '1em',
  },
  completeButton: {
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    padding: '10px 15px',
    borderRadius: '5px',
    cursor: 'pointer',
    width: '100%',
    fontSize: '1em',
  },
};

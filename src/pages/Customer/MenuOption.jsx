import React, { useState } from "react";
import CartButton from "../../components/CartButton";
import SetOption from "../Customer/SetOption";
// 1. 분리된 데이터 파일을 import 합니다.
import { menuAndServe } from "../../utils/MenuAndServe.js"; // (경로는 실제에 맞게 수정)

// 2. menuAndServe를 MenuOption가 사용하기 쉬운 배열 형태로 가공합니다.
// 2-1. 메뉴 목록 (type: 'menu')
const menuSets = Object.entries(menuAndServe)
  .filter(([key, value]) => value.type === "menu") // 'menu' 타입만 필터링
  .map(([id, data]) => ({
    // MenuOption가 기존에 사용하던 형식(id, name, img, items)으로 변환
    id: id,
    name: data.name,
    img: data.img || `https://via.placeholder.com/200x150?text=${data.name}`, // img가 없으면 placeholder
    items: data.items, // 모달에서 사용할 하위 아이템 목록
  }));

// 2-2. 서비스 목록 (type: 'service')
const serviceLevels = Object.entries(menuAndServe)
  .filter(([key, value]) => value.type === "service") // 'service' 타입만 필터링
  .map(([id, data]) => ({
    id: id, // 'srv_simple'
    name: data.name, // '심플 서비스'
  }));

/**
 * 선택된 메뉴의 기본 옵션 상태를 생성하는 헬퍼 함수
 * @param {object} menu - 선택된 메뉴 객체 (menuSets 배열의 요소)
 * @returns {object} - 예: { "steak": 1, "wine_bottle": 1 }
 */
const getInitialOptionsForMenu = (menu) => {
  if (!menu || !menu.items) return {};

  const initialOptions = {};
  for (const item of menu.items) {
    // item.id (예: 'steak')를 키로, defaultQuantity를 값으로 설정
    initialOptions[item.id] = item.defaultQuantity;
  }
  return initialOptions;
};

// --- MenuOption 컴포넌트 ---
export default function MenuOption() {
  const [selectedMenu, setSelectedMenu] = useState(null);
  // 4. options state는 빈 객체로 시작 (메뉴 선택 시 채워짐)
  const [options, setOptions] = useState({});
  const [selectedServiceId, setSelectedServiceId] = useState("");

  const [cart, setCart] = useState([]);
  const [showPurchase, setShowPurchase] = useState(false);

  /**
   * (수정) 메뉴 선택 시, 'selectedMenu'와 'options' state를 함께 설정
   */
  const handleMenuSelect = (menu) => {
    setSelectedMenu(menu);
    // 선택된 메뉴의 기본값으로 options state를 초기화합니다.
    setOptions(getInitialOptionsForMenu(menu));
  };

  /**
   * (기존 로직 동일) 옵션 수량 변경 핸들러
   * item ID (예: 'steak')를 키로 사용하여 동적으로 상태 업데이트
   */
  const handleOptionChange = (item, delta) => {
    setOptions((prev) => ({
      ...prev,
      [item]: Math.max(0, prev[item] + delta),
    }));
  };

  /**
   * (수정) 장바구니 추가 로직
   */
  const addToCart = () => {
    // 7. 서비스 레벨 선택 여부도 검사
    if (!selectedMenu || !selectedServiceId) {
      alert("메뉴와 서비스를 모두 선택해주세요!");
      return;
    }

    // 8. 장바구니에 저장할 데이터 구조 업데이트
    // serviceLevels 배열에서 선택된 ID에 해당하는 '이름'을 찾아 저장
    const serviceLevelName =
      serviceLevels.find((s) => s.id === selectedServiceId)?.name || "";

    setCart((prev) => [
      ...prev,
      {
        menu: selectedMenu.name,
        options, // 동적으로 설정된 options 객체 전체
        serviceLevel: serviceLevelName, // 예: "심플 서비스"
      },
    ]);

    // 9. state 초기화
    setSelectedMenu(null);
    setOptions({}); // 빈 객체로 초기화
    setSelectedServiceId("");
  };
  // --- 렌더링 ---

  if (showPurchase) return <SetOption />;

  return (
    <div style={{ padding: "20px", position: "relative" }}>
      <h1>주문 페이지</h1>

      {/* 메뉴세트 버튼 (데이터 소스만 menuSets로 변경) */}
      <div style={{ display: "flex", gap: "20px", marginBottom: "60px" }}>
        {menuSets.map((menu) => (
          <button
            key={menu.id}
            // 11. 메뉴 선택 핸들러 변경
            onClick={() => handleMenuSelect(menu)}
            style={{
              flex: 1,
              padding: "20px",
              border: "1px solid #ccc",
              cursor: "pointer",
            }}
          >
            <img
              src={menu.img} // menuSets에서 제공된 img (placeholder)
              alt={menu.name}
              style={{ width: "100%", height: "150px", objectFit: "cover" }}
            />
            <h2>{menu.name}</h2>
          </button>
        ))}
      </div>

      {/* 모달 */}
      {selectedMenu && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
          onClick={() => setSelectedMenu(null)}
        >
          <div
            style={{
              background: "#fff",
              padding: "20px",
              borderRadius: "10px",
              width: "400px",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2>{selectedMenu.name} 옵션</h2>

            {/* 12. (핵심) 메뉴 상세 옵션: 동적 렌더링 */}
            <div style={{ marginBottom: "20px" }}>
              <h4>상세 옵션</h4>
              {/* selectedMenu.items 배열을 순회하며 UI 생성 */}
              {selectedMenu.items.map((item) => (
                <div key={item.id} style={{ marginBottom: "10px" }}>
                  <p>{item.name}</p> {/* 예: "스테이크" (이름) */}
                  {/*
                    item.id (예: 'steak')를 사용하여
                    options state (예: { steak: 1 })에 접근
                  */}
                  <button onClick={() => handleOptionChange(item.id, -1)}>
                    -
                  </button>
                  <span style={{ margin: "0 10px" }}>{options[item.id]}</span>
                  <button onClick={() => handleOptionChange(item.id, 1)}>
                    +
                  </button>
                </div>
              ))}
            </div>

            {/* 14. (신규) 서비스 레벨 (Simple, Grand...) */}
            <div style={{ marginBottom: "20px" }}>
              <h4>서비스 레벨</h4>
              {serviceLevels.map((service) => (
                <label key={service.id} style={{ marginRight: "10px" }}>
                  <input
                    type="radio"
                    name="serviceLevel"
                    value={service.id} // 값으로 ID 사용
                    checked={selectedServiceId === service.id} // 새 state 사용
                    onChange={(e) => setSelectedServiceId(e.target.value)} // 새 state 사용
                  />
                  {service.name} {/* UI에는 이름 표시 */}
                </label>
              ))}
            </div>

            {/* 담기 버튼 (기존과 동일) */}
            <button onClick={addToCart} style={{ padding: "10px 20px" }}>
              장바구니에 담기
            </button>
          </div>
        </div>
      )}

      {/* 하단 네비게이션 (CartButton 컴포넌트는 수정 없음) */}
      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          width: "100%",
          height: "60px",
          background: "#eee",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: "20px",
        }}
      >
        <CartButton cart={cart} setShowPurchase={setShowPurchase} />
      </div>
    </div>
  );
}
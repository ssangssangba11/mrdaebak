import React, { useState } from "react";
import CartButton from "../../components/CartButton";

// 더미 메뉴 데이터
const menuSets = [
  { id: 1, name: "Menu Set A", img: "sample1.jpg" },
  { id: 2, name: "Menu Set B", img: "sample2.jpg" },
  { id: 3, name: "Menu Set C", img: "sample3.jpg" },
  { id: 4, name: "Menu Set D", img: "sample4.jpg" },
];

const servingStyles = ["Dine-in", "Take-out", "Delivery"];

export default function OrderPage() {
  const [selectedMenu, setSelectedMenu] = useState(null);
  const [options, setOptions] = useState({ steak: 0, wine: 0, bread: 0 });
  const [servingStyle, setServingStyle] = useState("");
  const [cart, setCart] = useState([]);
  const [showPurchase, setShowPurchase] = useState(false); // 구매 페이지 전환 여부
  //const [showBuyButton, setShowBuyButton] = useState(false); // hover 시 버튼 표시

  const handleOptionChange = (item, delta) => {
    setOptions((prev) => ({
      ...prev,
      [item]: Math.max(0, prev[item] + delta),
    }));
  };

  const addToCart = () => {
    if (!selectedMenu || !servingStyle) {
      alert("메뉴와 서빙 스타일을 선택해주세요!");
      return;
    }

    setCart((prev) => [
      ...prev,
      {
        menu: selectedMenu.name,
        options,
        servingStyle,
      },
    ]);

    // 초기화 후 모달 닫기
    setSelectedMenu(null);
    setOptions({ steak: 0, wine: 0, bread: 0 });
    setServingStyle("");
  };

  // 구매 페이지 컴포넌트 (간단 버전)
  const PurchasePage = () => (
    <div style={{ padding: "20px" }}>
      <button onClick={() => setShowPurchase(false)}>뒤로 가기</button>
      <h2>구매 페이지</h2>
      <ul>
        {cart.map((item, idx) => (
          <li key={idx}>
            {item.menu} | {item.servingStyle} | 🥩{item.options.steak} 🍷
            {item.options.wine} 🍞{item.options.bread}
          </li>
        ))}
      </ul>
      <button>구매</button>
    </div>
  );

  if (showPurchase) return <PurchasePage />;

  return (
    <div style={{ padding: "20px", position: "relative" }}>
      <h1>주문 페이지</h1>

      {/* 메뉴세트 버튼 */}
      <div style={{ display: "flex", gap: "20px", marginBottom: "60px" }}>
        {menuSets.map((menu) => (
          <button
            key={menu.id}
            onClick={() => setSelectedMenu(menu)}
            style={{
              flex: 1,
              padding: "20px",
              border: "1px solid #ccc",
              cursor: "pointer",
            }}
          >
            <img
              src={menu.img}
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
          onClick={() => setSelectedMenu(null)} // 바깥 클릭 닫기
        >
          <div
            style={{
              background: "#fff",
              padding: "20px",
              borderRadius: "10px",
              width: "400px",
            }}
            onClick={(e) => e.stopPropagation()} // 모달 내부 클릭 방지
          >
            <h2>{selectedMenu.name} 옵션</h2>

            {/* 메뉴 상세 옵션 */}
            <div style={{ marginBottom: "20px" }}>
              {["steak", "wine", "bread"].map((item) => (
                <div key={item} style={{ marginBottom: "10px" }}>
                  <p>{item}</p>
                  <button onClick={() => handleOptionChange(item, -1)}>-</button>
                  <span style={{ margin: "0 10px" }}>{options[item]}</span>
                  <button onClick={() => handleOptionChange(item, 1)}>+</button>
                </div>
              ))}
            </div>

            {/* 서빙 스타일 */}
            <div style={{ marginBottom: "20px" }}>
              <h4>서빙 스타일</h4>
              {servingStyles.map((style) => (
                <label key={style} style={{ marginRight: "10px" }}>
                  <input
                    type="radio"
                    name="servingStyle"
                    value={style}
                    checked={servingStyle === style}
                    onChange={(e) => setServingStyle(e.target.value)}
                  />
                  {style}
                </label>
              ))}
            </div>

            {/* 담기 버튼 */}
            <button onClick={addToCart} style={{ padding: "10px 20px" }}>
              장바구니에 담기
            </button>
          </div>
        </div>
      )}

      {/* 하단 네비게이션 */}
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
        {/* <div
          style={{ position: "relative" }}
          onMouseEnter={() => setShowBuyButton(true)}
          onMouseLeave={() => setShowBuyButton(false)}
        >
          <span style={{ fontSize: "24px", cursor: "pointer" }}>🛒</span>
          {cart.length > 0 && (
            <span
              style={{
                position: "absolute",
                top: -5,
                right: -10,
                background: "red",
                color: "#fff",
                borderRadius: "50%",
                padding: "2px 6px",
                fontSize: "12px",
              }}
            >
              {cart.length}
            </span>
          )}
        </div>

        {/* hover 시 구매 버튼 */}
        {/* {showBuyButton && cart.length > 0 && (
          <button
            onClick={() => setShowPurchase(true)}
            style={{ padding: "20px 16px", cursor: "pointer" }}
          >
            구매
          </button>
        )} */}
      </div>
    </div>
  );
}


// import React, { useState } from "react";

// const menuSets = [
//   { id: 1, name: "Menu Set A", img: "sample1.jpg" },
//   { id: 2, name: "Menu Set B", img: "sample2.jpg" },
//   { id: 3, name: "Menu Set C", img: "sample3.jpg" },
//   { id: 4, name: "Menu Set D", img: "sample4.jpg" },
// ];

// const servingStyles = ["Dine-in", "Take-out", "Delivery"];

// export default function OrderPage() {
//   const [selectedMenu, setSelectedMenu] = useState(null);
//   const [options, setOptions] = useState({ steak: 0, wine: 0, bread: 0 });
//   const [servingStyle, setServingStyle] = useState("");
//   const [cart, setCart] = useState([]);

//   const handleOptionChange = (item, delta) => {
//     setOptions((prev) => ({
//       ...prev,
//       [item]: Math.max(0, prev[item] + delta), // 음수 방지
//     }));
//   };

//   const addToCart = () => {
//     if (!selectedMenu || !servingStyle) {
//       alert("메뉴와 서빙 스타일을 선택해주세요!");
//       return;
//     }

//     setCart((prev) => [
//       ...prev,
//       {
//         menu: selectedMenu.name,
//         options,
//         servingStyle,
//       },
//     ]);

//     // 초기화
//     setSelectedMenu(null);
//     setOptions({ steak: 0, wine: 0, bread: 0 });
//     setServingStyle("");
//   };

//   return (
//     <div style={{ padding: "20px" }}>
//       <h1>주문 페이지</h1>

//       {/* 메뉴세트 버튼 */}
//       <div style={{ display: "flex", gap: "20px", marginBottom: "20px" }}>
//         {menuSets.map((menu) => (
//           <button
//             key={menu.id}
//             onClick={() => setSelectedMenu(menu)}
//             style={{
//               flex: 1,
//               padding: "20px",
//               border: "1px solid #ccc",
//               cursor: "pointer",
//             }}
//           >
//             <img
//               src={menu.img}
//               alt={menu.name}
//               style={{ width: "100%", height: "150px", objectFit: "cover" }}
//             />
//             <h2>{menu.name}</h2>
//           </button>
//         ))}
//       </div>

//       {/* 세부 옵션 */}
//       {selectedMenu && (
//         <div style={{ marginBottom: "20px" }}>
//           <h2>{selectedMenu.name} 옵션 선택</h2>
//           <div style={{ display: "flex", gap: "10px" }}>
//             {["steak", "wine", "bread"].map((item) => (
//               <div key={item}>
//                 <p>{item}</p>
//                 <button onClick={() => handleOptionChange(item, -1)}>-</button>
//                 <span style={{ margin: "0 10px" }}>{options[item]}</span>
//                 <button onClick={() => handleOptionChange(item, 1)}>+</button>
//               </div>
//             ))}
//           </div>
//         </div>
//       )}

//       {/* 서빙 스타일 선택 */}
//       {selectedMenu && (
//         <div style={{ marginBottom: "20px" }}>
//           <h3>서빙 스타일 선택</h3>
//           {servingStyles.map((style) => (
//             <label key={style} style={{ marginRight: "10px" }}>
//               <input
//                 type="radio"
//                 name="servingStyle"
//                 value={style}
//                 checked={servingStyle === style}
//                 onChange={(e) => setServingStyle(e.target.value)}
//               />
//               {style}
//             </label>
//           ))}
//         </div>
//       )}

//       {/* 장바구니 담기 */}
//       {selectedMenu && (
//         <button onClick={addToCart} style={{ padding: "10px 20px" }}>
//           장바구니에 담기
//         </button>
//       )}

//       {/* 장바구니 */}
//       <div style={{ marginTop: "40px" }}>
//         <h2>장바구니</h2>
//         {cart.length === 0 ? (
//           <p>아직 선택된 메뉴가 없습니다.</p>
//         ) : (
//           <ul>
//             {cart.map((item, idx) => (
//               <li key={idx}>
//                 {item.menu} | {item.servingStyle} | 🥩{item.options.steak} 🍷
//                 {item.options.wine} 🍞{item.options.bread}
//               </li>
//             ))}
//           </ul>
//         )}
//       </div>
//     </div>
//   );
// }

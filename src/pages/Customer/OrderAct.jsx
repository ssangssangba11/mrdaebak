import React, { useState } from "react";
// =================================================================
// 1. MenuAndServe.js의 내용 (Class)
// =================================================================
/**
 * (비공개) 원본 메뉴 및 서비스 데이터 카탈로그
 */
const navigate = useNavigate()
const _menuDataCatalog = {
  dnnr_valentine: {
    name: "발렌타인 디너",
    type: "menu",
    price: 95000,
    img: "https://placehold.co/200x150/f8c0c8/633e44?text=Valentine",
    items: [
      { id: "dnn_plate_ht", name: "접시(하트, 큐피드)", defaultQuantity: 1, price: 0 },
      { id: "dnn_napkin", name: "냅킨", defaultQuantity: 1, price: 0 },
      { id: "dnn_wine_bottle", name: "와인 한 병", defaultQuantity: 1, price: 50000 },
      { id: "dnn_steak", name: "스테이크", defaultQuantity: 1, price: 45000 },
    ],
  },
  dnnr_french: {
    name: "프렌치 디너",
    type: "menu",
    price: 77000,
    img: "https://placehold.co/200x150/c0d8f8/3e4a63?text=French",
    items: [
      { id: "dnn_coffee_cup", name: "커피 한 잔", defaultQuantity: 1, price: 5000 },
      { id: "dnn_wine_glass", name: "와인 한 잔", defaultQuantity: 1, price: 12000 },
      { id: "dnn_salad", name: "샐러드", defaultQuantity: 1, price: 15000 },
      { id: "dnn_steak", name: "스테이크", defaultQuantity: 1, price: 45000 },
    ],
  },
  dnnr_english: {
    name: "잉글리시 디너",
    type: "menu",
    price: 60000,
    img: "https://placehold.co/200x150/f8eec0/635e3e?text=English",
    items: [
      { id: "dnn_scrambled_eggs", name: "에그스크램블", defaultQuantity: 1, price: 8000 },
      { id: "dnn_bacon", name: "베이컨", defaultQuantity: 1, price: 4000 },
      { id: "dnn_bread", name: "빵", defaultQuantity: 1, price: 3000 },
      { id: "dnn_steak", name: "스테이크", defaultQuantity: 1, price: 45000 },
    ],
  },
  dnnr_feast: {
    name: "피스트 디너 (2인 고정)",
    type: "menu",
    price: 234000,
    img: "https://placehold.co/200x150/f8dcc0/634c3e?text=Feast",
    items: [
      { id: "dnn_champagne", name: "샴페인 한 병", defaultQuantity: 1, price: 70000 },
      { id: "dnn_baguette", name: "바게트빵", defaultQuantity: 4, price: 3000 },
      { id: "dnn_coffee_pot", name: "커피 1포트", defaultQuantity: 1, price: 12000 },
      { id: "dnn_wine_bottle", name: "와인 한 병", defaultQuantity: 1, price: 50000 },
      { id: "dnn_steak", name: "스테이크", defaultQuantity: 2, price: 45000 },
    ],
  },
  srv_simple: {
    name: "Dine-in", // OrderPage에서 사용하는 이름
    type: "service",
    price: 500,
    items: [
      { id: "svc_plastic_plate", name: "플라스틱 접시", defaultQuantity: 1, price: 100 },
      { id: "svc_plastic_cup", name: "플라스틱 컵", defaultQuantity: 1, price: 100 },
      { id: "svc_paper_napkin", name: "종이 냅킨", defaultQuantity: 1, price: 50 },
      { id: "svc_plastic_tray", name: "플라스틱 쟁반", defaultQuantity: 1, price: 200 },
      { id: "svc_plastic_wine_glass", name: "(if와인) 플라스틱 잔", defaultQuantity: 0, price: 300 },
    ],
  },
  srv_grand: {
    name: "Take-out", // OrderPage에서 사용하는 이름
    type: "service",
    price: 2500,
    items: [
      { id: "svc_ceramic_plate", name: "도자기 접시", defaultQuantity: 1, price: 500 },
      { id: "svc_ceramic_cup", name: "도자기 컵", defaultQuantity: 1, price: 300 },
      { id: "svc_cotton_napkin", name: "흰면 냅킨", defaultQuantity: 1, price: 400 },
      { id: "svc_wood_tray", name: "나무쟁반", defaultQuantity: 1, price: 1000 },
      { id: "svc_plastic_wine_glass", name: "(if와인) 플라스틱 잔", defaultQuantity: 0, price: 300 },
    ],
  },
  srv_deluxe: {
    name: "Delivery", // OrderPage에서 사용하는 이름
    type: "service",
    price: 18000,
    items: [
      { id: "svc_vase_flowers", name: "작은 꽃병(꽃들포함)", defaultQuantity: 1, price: 15000 },
      { id: "svc_ceramic_plate", name: "도자기 접시", defaultQuantity: 1, price: 500 },
      { id: "svc_ceramic_cup", name: "도자기 컵", defaultQuantity: 1, price: 300 },
      { id: "svc_linen_napkin", name: "린넨 냅킨", defaultQuantity: 1, price: 800 },
      { id: "svc_wood_tray", name: "나무쟁반", defaultQuantity: 1, price: 1000 },
      { id: "svc_glass_wine_glass", name: "(if와인) 유리잔", defaultQuantity: 0, price: 1000 },
    ],
  },
};

class MenuAndServe {
  #data = _menuDataCatalog;

  get(id) {
    if (!this.#data[id]) return null;
    return JSON.parse(JSON.stringify(this.#data[id]));
  }

  getMenus() {
    return Object.entries(this.#data)
      .filter(([_, d]) => d.type === "menu")
      .map(([id, d]) => ({ id, name: d.name, img: d.img, price: d.price }));
  }

  getServices() {
    return Object.entries(this.#data)
      .filter(([_, d]) => d.type === "service")
      .map(([id, d]) => ({ id, name: d.name, price: d.price }));
  }

  dnnr_valentine() {
    return this.get("dnnr_valentine");
  }
  dnnr_french() {
    return this.get("dnnr_french");
  }
  dnnr_english() {
    return this.get("dnnr_english");
  }
  dnnr_feast() {
    return this.get("dnnr_feast");
  }
  srv_simple() {
    return this.get("srv_simple");
  }
  srv_grand() {
    return this.get("srv_grand");
  }
  srv_deluxe() {
    return this.get("srv_deluxe");
  }
}

// =================================================================
// 2. MenuOption.js의 내용 (Class)
// =================================================================
class MenuOption {
  // 생성자에서 dataService (MenuAndServe 인스턴스)를 받도록 수정
  constructor(dataService) {
    this.dataService = dataService; // 주입된 인스턴스 저장
    this.menu = []; // 선택된 메뉴 세트(dnnr, srv 세트)
    this.dnnr = { id: null, name: "", options: { steak: 0, wine: 0, bread: 0 } }; // 4개 중 하나
    this.srv = ""; // 3개 서빙 스타일 중 하나
    this.cart = []; // 장바구니
    this.showPurchase = false; // 구매 페이지 표시 여부
  }

  // OrderPage가 요청하는 메서드 (데이터 프록시)
  getMenuList() {
    return this.dataService.getMenus();
  }

  // OrderPage가 요청하는 메서드 (데이터 프록시 + 가공)
  getServingStyles() {
    return this.dataService.getServices().map((service) => service.name);
  }

  /** =====================
   *  메뉴 선택 관련
   * ===================== */
  sel_dnnr(menuObj) {
    // menuObj: { id, name, img }
    this.dnnr = {
      id: menuObj.id,
      name: menuObj.name,
      options: { steak: 0, wine: 0, bread: 0 },
    };
  }

  sel_srv(servingStyle) {
    // servingStyle: 문자열 ("Dine-in" | "Take-out" | "Delivery")
    this.srv = servingStyle;
  }

  /** =====================
   *  옵션 수량 변경
   * ===================== */
  handleOptionChange(item, delta) {
    // item: "steak" | "wine" | "bread"
    // delta: +1 or -1
    const newVal = Math.max(0, this.dnnr.options[item] + delta);
    this.dnnr.options[item] = newVal;
  }

  /** =====================
   *  장바구니 관리
   * ===================== */
  addToCart() {
    if (!this.dnnr.name || !this.srv) {
      console.warn("메뉴와 서빙 스타일을 선택해주세요!"); // alert() 대신 console.warn 사용
      return;
    }

    const newItem = {
      menu: this.dnnr.name,
      options: { ...this.dnnr.options },
      servingStyle: this.srv,
    };

    this.cart.push(newItem);
    this.menu.push({ dnnr: this.dnnr, srv: this.srv });

    // 선택 초기화
    this.dnnr = { id: null, name: "", options: { steak: 0, wine: 0, bread: 0 } };
    this.srv = "";
  }

  /** =====================
   *  음성 주문 (더미)
   * ===================== */
  voice_order() {
    // 나중에 음성 인식 로직 연결
    console.log("음성 주문 기능 준비 중...");
  }

  parsing_voice_order() {
    // 음성 파싱 로직
    console.log("음성 파싱 기능 준비 중...");
  }

  /** =====================
   *  전체 메뉴 반환
   * ===================== */
  ordered_menu() {
    return this.menu;
  }

  /** =====================
   *  구매 페이지 이동
   * ===================== */
  go_buy_page() {
    this.showPurchase = true;
    return this.cart;
  }

  /** =====================
   *  구매 페이지 닫기
   * ===================== */
  close_buy_page() {
    this.showPurchase = false;
  }
}

// =================================================================
// 3. CartButton.jsx의 내용 (Component)
// =================================================================
function CartButton({ cart, setShowPurchase }) {
  const totalItems = cart.length;

  return (
    <button
      onClick={setShowPurchase}
      style={{
        padding: "10px 20px",
        fontSize: "16px",
        cursor: "pointer",
        background: "#007bff",
        color: "white",
        border: "none",
        borderRadius: "5px",
      }}
    >
      🛒 장바구니 보기 ({totalItems})
    </button>
  );
}

// =================================================================
// 4. 로직 인스턴스 생성 (*** 중요 ***)
// (파일 최상단, React 컴포넌트 바깥에서 단 한번만 실행)
// =================================================================
// 1. MenuAndServe 클래스를 'new'로 인스턴스화
const menuAndServeInstance = new MenuAndServe();
// 2. MenuOption 클래스를 'new'로 인스턴스화 (데이터 인스턴스 주입)
const menuManager = new MenuOption(menuAndServeInstance);

// =================================================================
// 5. OrderPage (메인 컴포넌트)
// =================================================================
export default function OrderPage() {
  // useState 훅을 사용하여 React 상태 관리
  const [selectedMenu, setSelectedMenu] = useState(null);
  const [options, setOptions] = useState({});
  const [servingStyle, setServingStyle] = useState("");
  const [cart, setCart] = useState([]);
  const [showPurchase, setShowPurchase] = useState(false);

  // menuManager는 이제 위에서 생성된 '인스턴스'입니다.
  // 'new'를 사용하지 않고, React의 useState를 사용해 인스턴스에서 데이터를 가져옵니다.
  // (이 데이터는 정적이므로 useState는 사실 필요 없지만, 명확성을 위해 둡니다)
  const [menuSets] = useState(() => menuManager.getMenuList());
  const [servingStyles] = useState(() => menuManager.getServingStyles());

  /** =====================
   * 메뉴 선택
   * ===================== */
  const selectMenu = (menu) => {
    menuManager.sel_dnnr(menu);
    // menuManager의 '상태'가 변경되었으므로, React의 '상태'도 업데이트(set)해야 합니다.
    setSelectedMenu(menuManager.dnnr);
    setOptions(menuManager.dnnr.options);
  };

  /** =====================
   * 옵션 변경
   * ===================== */
  const handleOptionChange = (item, delta) => {
    menuManager.handleOptionChange(item, delta);
    // menuManager의 내부 상태가 바뀌었으므로, React도 알려줘야 합니다.
    // 객체를 복제(spread: ...)해야 React가 변경을 감지합니다.
    setOptions({ ...menuManager.dnnr.options });
  };

  /** =====================
   * 서빙 스타일 선택
   * ===================== */
  const handleServingSelect = (style) => {
    menuManager.sel_srv(style);
    setServingStyle(style); // React 상태 업데이트
  };

  /** =====================
   * 장바구니 추가
   * ===================== */
  const addToCart = () => {
    menuManager.addToCart();
    // menuManager의 카트가 변경되었으므로 React 상태도 업데이트
    setCart([...menuManager.cart]);
    
    // menuManager가 내부 상태를 초기화했으므로, React 상태도 동일하게 초기화
    setSelectedMenu(null);
    setOptions({});
    setServingStyle("");
  };

  /** =====================
   * 구매 페이지 전환
   * ===================== */
  const goPurchase = () => {
    const newCart = menuManager.go_buy_page(); // 내부 showPurchase = true 됨
    setCart(newCart); // 카트 데이터 동기화
    setShowPurchase(true); // React 상태도 true로 변경
  };

  const backToOrder = () => {
    menuManager.close_buy_page(); // 내부 showPurchase = false 됨
    setShowPurchase(false); // React 상태도 false로 변경
  };

  /** =====================
   * 구매 페이지 (Sub-Component)
   * ===================== */
  const PurchasePage = () => (
    <div style={{ padding: "20px" }}>
      <button onClick={backToOrder}>뒤로가기</button>
      <h2>구매 페이지</h2>
      <ul>
        {cart.map((item, idx) => (
          <li key={idx}>
            {item.menu} | {item.servingStyle} | 🥩{item.options.steak} 🍷
            {item.options.wine} 🍞{item.options.bread}
          </li>
        ))}
      </ul>
      <button onClick={() => navigate("/purchase")}>구매</button>
    </div>
  );

  // React 렌더링 로직
  if (showPurchase) return <PurchasePage />;

  /** =====================
   * 주문 페이지 (Main Render)
   * ===================== */
  return (
    <div style={{ padding: "20px", position: "relative" }}>
      <h1>주문 페이지</h1>

      {/* 메뉴 버튼 */}
      <div style={{ display: "flex", gap: "20px", marginBottom: "60px" }}>
        {menuSets.map((menu) => (
          <button
            key={menu.id}
            onClick={() => selectMenu(menu)}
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
              onError={(e) => {
                e.target.src = "https://placehold.co/200x150/eee/ccc?text=Image";
              }}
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
            zIndex: 10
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

            {/* 옵션 */}
            <div style={{ marginBottom: "20px" }}>
              {Object.keys(options).map((item) => (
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
                    onChange={(e) => handleServingSelect(e.target.value)}
                  />
                  {style}
                </label>
              ))}
            </div>

            <button onClick={addToCart} style={{ padding: "10px 20px" }}>
              장바구니에 담기
            </button>
          </div>
        </div>
      )}

      {/* 하단 바 */}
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
          zIndex: 5
        }}
      >
        {/* CartButton 컴포넌트는 이제 이 파일 내에 정의되어 있으므로 바로 사용 가능 */}
        <CartButton cart={cart} setShowPurchase={goPurchase} />
      </div>
    </div>
  );
}


// import React, { useState } from "react";
// import CartButton from "../../components/CartButton";
// import MenuOption from "./MenuOption"; // 로직 클래스
// import MenuAndServe from "../../components/MenuAndServe"; // 데이터 클래스

// const menuAndServeInstance = new MenuAndServe();
// // 2. MenuOption 인스턴스 생성 (MenuAndServe 인스턴스 주입)
// const menuManager = new MenuOption(menuAndServeInstance);

// export default function OrderAct() {
//   const [selectedMenu, setSelectedMenu] = useState(null);
//   const [options, setOptions] = useState({});
//   const [servingStyle, setServingStyle] = useState("");
//   const [cart, setCart] = useState([]);
//   const [showPurchase, setShowPurchase] = useState(false);

//   // 메뉴 목록
//   const menuSets = menuManager.getMenuList();
//   const servingStyles = menuManager.getServingStyles();

//   /** =====================
//    * 메뉴 선택
//    * ===================== */
//   const selectMenu = (menu) => {
//     menuManager.sel_dnnr(menu);
//     setSelectedMenu(menuManager.dnnr);
//     setOptions(menuManager.dnnr.options);
//   };

//   /** =====================
//    * 옵션 변경
//    * ===================== */
//   const handleOptionChange = (item, delta) => {
//     menuManager.handleOptionChange(item, delta);
//     setOptions({ ...menuManager.dnnr.options });
//   };

//   /** =====================
//    * 서빙 스타일 선택
//    * ===================== */
//   const handleServingSelect = (style) => {
//     menuManager.sel_srv(style);
//     setServingStyle(style);
//   };

//   /** =====================
//    * 장바구니 추가
//    * ===================== */
//   const addToCart = () => {
//     menuManager.addToCart();
//     setCart([...menuManager.cart]);
//     setSelectedMenu(null);
//     setOptions({});
//     setServingStyle("");
//   };

//   /** =====================
//    * 구매 페이지 전환
//    * ===================== */
//   const goPurchase = () => {
//     const newCart = menuManager.go_bAct();
//     setCart(newCart);
//     setShowPurchase(true);
//   };

//   const backToOrder = () => {
//     menuManager.close_buy_page();
//     setShowPurchase(false);
//   };

//   /** =====================
//    * 구매 페이지
//    * ===================== */
//   const PurchasePage = () => (
//     <div style={{ padding: "20px" }}>
//       <button onClick={backToOrder}>뒤로가기</button>
//       <h2>구매 페이지</h2>
//       <ul>
//         {cart.map((item, idx) => (
//           <li key={idx}>
//             {item.menu} | {item.servingStyle} | 🥩{item.options.steak} 🍷
//             {item.options.wine} 🍞{item.options.bread}
//           </li>
//         ))}
//       </ul>
//       <button>구매</button>
//     </div>
//   );

//   if (showPurchase) return <PurchasePage />;

//   /** =====================
//    * 주문 페이지
//    * ===================== */
//   return (
//     <div style={{ padding: "20px", position: "relative" }}>
//       <h1>주문 페이지</h1>

//       {/* 메뉴 버튼 */}
//       <div style={{ display: "flex", gap: "20px", marginBottom: "60px" }}>
//         {menuSets.map((menu) => (
//           <button
//             key={menu.id}
//             onClick={() => selectMenu(menu)}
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

//       {/* 모달 */}
//       {selectedMenu && (
//         <div
//           style={{
//             position: "fixed",
//             top: 0,
//             left: 0,
//             width: "100%",
//             height: "100%",
//             background: "rgba(0,0,0,0.5)",
//             display: "flex",
//             justifyContent: "center",
//             alignItems: "center",
//           }}
//           onClick={() => setSelectedMenu(null)}
//         >
//           <div
//             style={{
//               background: "#fff",
//               padding: "20px",
//               borderRadius: "10px",
//               width: "400px",
//             }}
//             onClick={(e) => e.stopPropagation()}
//           >
//             <h2>{selectedMenu.name} 옵션</h2>

//             {/* 옵션 */}
//             <div style={{ marginBottom: "20px" }}>
//               {Object.keys(options).map((item) => (
//                 <div key={item} style={{ marginBottom: "10px" }}>
//                   <p>{item}</p>
//                   <button onClick={() => handleOptionChange(item, -1)}>-</button>
//                   <span style={{ margin: "0 10px" }}>{options[item]}</span>
//                   <button onClick={() => handleOptionChange(item, 1)}>+</button>
//                 </div>
//               ))}
//             </div>

//             {/* 서빙 스타일 */}
//             <div style={{ marginBottom: "20px" }}>
//               <h4>서빙 스타일</h4>
//               {servingStyles.map((style) => (
//                 <label key={style} style={{ marginRight: "10px" }}>
//                   <input
//                     type="radio"
//                     name="servingStyle"
//                     value={style}
//                     checked={servingStyle === style}
//                     onChange={(e) => handleServingSelect(e.target.value)}
//                   />
//                   {style}
//                 </label>
//               ))}
//             </div>

//             <button onClick={addToCart} style={{ padding: "10px 20px" }}>
//               장바구니에 담기
//             </button>
//           </div>
//         </div>
//       )}

//       {/* 하단 바 */}
//       <div
//         style={{
//           position: "fixed",
//           bottom: 0,
//           left: 0,
//           width: "100%",
//           height: "60px",
//           background: "#eee",
//           display: "flex",
//           justifyContent: "center",
//           alignItems: "center",
//           gap: "20px",
//         }}
//       >
//         <CartButton cart={cart} setShowPurchase={goPurchase} />
//       </div>
//     </div>
//   );
// }

export const menuAndServe = {
  // --- 메뉴 (Menus) ---
  // 각 메뉴의 'price'는 설정된 'items'의 'defaultQuantity'를 기준으로 한
  // 기본 세트 가격입니다.
  dnnr_valentine: {
    name: '발렌타인 디너',
    type: 'menu',
    price: 95000, // (와인 50000 + 스테이크 45000)
    img: 'https://via.placeholder.com/200x150?text=Valentine',
    items: [
      // 'price'는 개별 아이템의 '단가'입니다.
      { id: 'plate_heart', name: '접시(하트, 큐피드)', defaultQuantity: 1, price: 0 },
      { id: 'napkin', name: '냅킨', defaultQuantity: 1, price: 0 },
      { id: 'wine_bottle', name: '와인 한 병', defaultQuantity: 1, price: 50000 },
      { id: 'steak', name: '스테이크', defaultQuantity: 1, price: 45000 },
    ],
  },
  dnnr_french: {
    name: '프렌치 디너',
    type: 'menu',
    price: 77000, // (커피 5000 + 와인 12000 + 샐러드 15000 + 스테이크 45000)
    img: 'https://via.placeholder.com/200x150?text=French',
    items: [
      { id: 'coffee', name: '커피 한 잔', defaultQuantity: 1, price: 5000 },
      { id: 'wine_glass', name: '와인 한 잔', defaultQuantity: 1, price: 12000 },
      { id: 'salad', name: '샐러드', defaultQuantity: 1, price: 15000 },
      { id: 'steak', name: '스테이크', defaultQuantity: 1, price: 45000 },
    ],
  },
  dnnr_english: {
    name: '잉글리시 디너',
    type: 'menu',
    price: 60000, // (에그 8000 + 베이컨 4000 + 빵 3000 + 스테이크 45000)
    img: 'https://via.placeholder.com/200x150?text=English',
    items: [
      { id: 'scrambled_eggs', name: '에그스크램블', defaultQuantity: 1, price: 8000 },
      { id: 'bacon', name: '베이컨', defaultQuantity: 1, price: 4000 },
      { id: 'bread', name: '빵', defaultQuantity: 1, price: 3000 },
      { id: 'steak', name: '스테이크', defaultQuantity: 1, price: 45000 },
    ],
  },
  dnnr_feast: {
    name: '피스트 디너 (2인 고정)',
    type: 'menu',
    price: 234000, // (샴페인 70000 + 바게트 4*3000 + 커피 12000 + 와인 50000 + 스테이크 2*45000)
    img: 'https://via.placeholder.com/200x150?text=Feast',
    items: [
      { id: 'champagne', name: '샴페인 한 병', defaultQuantity: 1, price: 70000 },
      { id: 'baguette', name: '바게트빵', defaultQuantity: 4, price: 3000 },
      { id: 'coffee_pot', name: '커피 1포트', defaultQuantity: 1, price: 12000 },
      { id: 'wine_bottle', name: '와인 한 병', defaultQuantity: 1, price: 50000 },
      { id: 'steak', name: '스테이크', defaultQuantity: 2, price: 45000 },
    ],
  },
  // --- 서비스 (Services) ---
  // 서비스 'price'는 해당 서비스를 이용하기 위한 기본 '봉사료/이용료'입니다.
  // 'items'의 가격은 기본 제공량(defaultQuantity)을 초과하여 추가할 때의 비용입니다.
  srv_simple: {
    name: '심플 서비스',
    type: 'service',
    price: 500, // 기본 서비스 이용료
    items: [
      { id: 'plastic_plate', name: '플라스틱 접시', defaultQuantity: 1, price: 100 },
      { id: 'plastic_cup', name: '플라스틱 컵', defaultQuantity: 1, price: 100 },
      { id: 'paper_napkin', name: '종이 냅킨', defaultQuantity: 1, price: 50 },
      { id: 'plastic_tray', name: '플라스틱 쟁반', defaultQuantity: 1, price: 200 },
      { id: 'plastic_wine_glass', name: '(if와인) 플라스틱 잔', defaultQuantity: 0, price: 300 },
    ],
  },
  srv_grand: {
    name: '그랜드 서비스',
    type: 'service',
    price: 2500, // 업그레이드된 서비스 이용료
    items: [
      { id: 'ceramic_plate', name: '도자기 접시', defaultQuantity: 1, price: 500 },
      { id: 'ceramic_cup', name: '도자기 컵', defaultQuantity: 1, price: 300 },
      { id: 'cotton_napkin', name: '흰면 냅킨', defaultQuantity: 1, price: 400 },
      { id: 'wood_tray', name: '나무쟁반', defaultQuantity: 1, price: 1000 },
      { id: 'plastic_wine_glass', name: '(if와인) 플라스틱 잔', defaultQuantity: 0, price: 300 },
    ],
  },
  srv_deluxe: {
    name: '디럭스 서비스',
    type: 'service',
    price: 18000, // 꽃, 린넨 등이 포함된 최상위 이용료
    items: [
      { id: 'vase_flowers', name: '작은 꽃병(꽃들포함)', defaultQuantity: 1, price: 15000 },
      { id: 'ceramic_plate', name: '도자기 접시', defaultQuantity: 1, price: 500 },
      { id: 'ceramic_cup', name: '도자기 컵', defaultQuantity: 1, price: 300 },
      { id: 'linen_napkin', name: '린넨 냅킨', defaultQuantity: 1, price: 800 },
      { id: 'wood_tray', name: '나무쟁반', defaultQuantity: 1, price: 1000 },
      { id: 'glass_wine_glass', name: '(if와인) 유리잔', defaultQuantity: 0, price: 1000 },
    ],
  },
};

// export const menuAndServe = {
//   // --- 메뉴 (Menus) ---
//   dnnr_valentine: {
//     name: '발렌타인 디너',
//     type: 'menu',
//     items: [
//       { id: 'plate_heart', name: '접시(하트, 큐피드)', defaultQuantity: 1 },
//       { id: 'napkin', name: '냅킨', defaultQuantity: 1 },
//       { id: 'wine_bottle', name: '와인 한 병', defaultQuantity: 1 },
//       { id: 'steak', name: '스테이크', defaultQuantity: 1 },
//     ],
//   },
//   dnnr_french: {
//     name: '프렌치 디너',
//     type: 'menu',
//     items: [
//       { id: 'coffee', name: '커피 한 잔', defaultQuantity: 1 },
//       { id: 'wine_glass', name: '와인 한 잔', defaultQuantity: 1 },
//       { id: 'salad', name: '샐러드', defaultQuantity: 1 },
//       { id: 'steak', name: '스테이크', defaultQuantity: 1 },
//     ],
//   },
//   dnnr_english: {
//     name: '잉글리시 디너', // (내용은 아침식사 같지만 요청대로)
//     type: 'menu',
//     items: [
//       { id: 'scrambled_eggs', name: '에그스크램블', defaultQuantity: 1 },
//       { id: 'bacon', name: '베이컨', defaultQuantity: 1 },
//       { id: 'bread', name: '빵', defaultQuantity: 1 },
//       { id: 'steak', name: '스테이크', defaultQuantity: 1 },
//     ],
//   },
//   dnnr_feast: {
//     name: '피스트 디너 (2인 고정)',
//     type: 'menu',
//     items: [
//       { id: 'champagne', name: '샴페인 한 병', defaultQuantity: 1 },
//       { id: 'baguette', name: '바게트빵', defaultQuantity: 4 },
//       { id: 'coffee_pot', name: '커피 1포트', defaultQuantity: 1 },
//       { id: 'wine_bottle', name: '와인 한 병', defaultQuantity: 1 },
//       { id: 'steak', name: '스테이크', defaultQuantity: 2 },
//     ],
//   },
//   // --- 서비스 (Services) ---
//   srv_simple: {
//     name: '심플 서비스',
//     type: 'service',
//     items: [
//       { id: 'plastic_plate', name: '플라스틱 접시', defaultQuantity: 1 },
//       { id: 'plastic_cup', name: '플라스틱 컵', defaultQuantity: 1 },
//       { id: 'paper_napkin', name: '종이 냅킨', defaultQuantity: 1 },
//       { id: 'plastic_tray', name: '플라스틱 쟁반', defaultQuantity: 1 },
//       { id: 'plastic_wine_glass', name: '(if와인) 플라스틱 잔', defaultQuantity: 0 }, // 조건부 항목은 기본 0
//     ],
//   },
//   srv_grand: {
//     name: '그랜드 서비스',
//     type: 'service',
//     items: [
//       { id: 'ceramic_plate', name: '도자기 접시', defaultQuantity: 1 },
//       { id: 'ceramic_cup', name: '도자기 컵', defaultQuantity: 1 },
//       { id: 'cotton_napkin', name: '흰면 냅킨', defaultQuantity: 1 },
//       { id: 'wood_tray', name: '나무쟁반', defaultQuantity: 1 },
//       { id: 'plastic_wine_glass', name: '(if와인) 플라스틱 잔', defaultQuantity: 0 },
//     ],
//   },
//   srv_deluxe: {
//     name: '디럭스 서비스',
//     type: 'service',
//     items: [
//       { id: 'vase_flowers', name: '작은 꽃병(꽃들포함)', defaultQuantity: 1 },
//       { id: 'ceramic_plate', name: '도자기 접시', defaultQuantity: 1 },
//       { id: 'ceramic_cup', name: '도자기 컵', defaultQuantity: 1 },
//       { id: 'linen_napkin', name: '린넨 냅킨', defaultQuantity: 1 },
//       { id: 'wood_tray', name: '나무쟁반', defaultQuantity: 1 },
//       { id: 'glass_wine_glass', name: '(if와인) 유리잔', defaultQuantity: 0 },
//     ],
//   },
// };

// /**
//  * initialOptionsData를 기반으로 React state의 초기값을 생성하는 헬퍼 함수입니다.
//  * 구조 예시:
//  * {
//  * dnnr_valentine: { items: { plate_heart: 1, napkin: 1, ... } },
//  * dnnr_french: { items: { coffee: 1, ... } },
//  * ...
//  * }
//  */
// const createInitialState = () => {
//   const state = {};
//   // initialOptionsData의 모든 키(예: 'dnnr_valentine')를 순회합니다.
//   for (const [optionId, optionData] of Object.entries(initialOptionsData)) {
//     // state 객체에 해당 ID로 새 항목을 만듭니다.
//     state[optionId] = { items: {} };
//     // 해당 옵션의 모든 하위 아이템을 순회합니다.
//     for (const item of optionData.items) {
//       // items 객체에 [아이템ID]: 기본수량 으로 값을 설정합니다.
//       state[optionId].items[item.id] = item.defaultQuantity;
//     }
//   }
//   return state;
// };

// /**
//  * 메뉴 및 서비스 옵션의 하위 항목 수량을 조절하는 컴포넌트
//  */
// const MenuOptions = () => {
//   // useState의 초기값으로 헬퍼 함수를 직접 전달하면,
//   // 컴포넌트가 처음 마운트될 때 *한 번만* 실행되어 초기 state를 설정합니다.
//   const [quantities, setQuantities] = useState(createInitialState);

//   /**
//    * 수량 입력(input)이 변경될 때 호출되는 이벤트 핸들러입니다.
//    * @param {string} optionId - 상위 개념 ID (예: 'dnnr_valentine')
//    * @param {string} itemId - 변경된 하위 아이템 ID (예: 'plate_heart')
//    * @param {string} value - input에서 받은 값 (문자열)
//    */
//   const handleQuantityChange = (optionId, itemId, value) => {
//     // 입력값을 정수로 변환하고, 0 미만이 되지 않도록 보장합니다. (NaN일 경우 0)
//     const newQuantity = Math.max(0, parseInt(value) || 0);

//     // React state는 불변성을 지켜야 합니다.
//     // setQuantities에 함수를 전달하여 이전 state(prevQuantities)를 기반으로
//     // 새로운 state 객체를 생성하여 반환합니다.
//     setQuantities(prevQuantities => ({
//       ...prevQuantities, // state의 최상위 레벨 복사 (예: dnnr_french, srv_simple 등)
//       [optionId]: { // 변경이 필요한 상위 옵션(예: 'dnnr_valentine')의 객체를 새로 만듭니다.
//         ...prevQuantities[optionId], // 해당 옵션의 이전 내용 복사 (지금은 'items' 밖에 없지만)
//         items: { // 'items' 객체를 새로 만듭니다.
//           ...prevQuantities[optionId].items, // 'items'의 모든 하위 아이템 수량 복사
//           [itemId]: newQuantity, // 변경이 필요한 특정 아이템(예: 'plate_heart')의 수량만 덮어씁니다.
//         },
//       },
//     }));
//   };

//   // initialOptionsData를 기반으로 UI를 렌더링합니다.
//   // state(quantities)는 현재 수량을 표시하고 업데이트하는 데 사용됩니다.
//   return (
//     <div className="menu-options-container" style={styles.container}>
//       <h1>메뉴/서비스 수량 조절</h1>
//       {/* Object.entries(initialOptionsData)는 
//         [ ['dnnr_valentine', { name: ... }], ['dnnr_french', { name: ... }] ]
//         와 같은 배열을 반환합니다. 이를 map으로 순회합니다.
//       */}
//       {Object.entries(initialOptionsData).map(([optionId, optionData]) => (
//         // optionId는 React의 'key'로 사용되어 렌더링 효율을 높입니다.
//         <div key={optionId} className="option-group" style={styles.optionGroup}>
//           <h3 style={styles.header}>
//             {optionData.name}
//             {/* 메뉴인지 서비스인지 구분 태그 표시 */}
//             <span style={styles.typeTag}>({optionData.type})</span>
//           </h3>
//           <ul style={styles.itemList}>
//             {/* 각 옵션의 하위 아이템 배열(optionData.items)을 순회합니다. */}
//             {optionData.items.map(item => (
//               <li key={item.id} style={styles.itemRow}>
//                 {/* <label>의 htmlFor 속성은 <input>의 id와 연결되어
//                   라벨을 클릭해도 input이 포커스됩니다. (웹 접근성)
//                   ID는 "dnnr_valentine-plate_heart"처럼 고유하게 조합합니다.
//                 */}
//                 <label htmlFor={`${optionId}-${item.id}`} style={styles.label}>
//                   {item.name}
//                 </label>
//                 <input
//                   type="number"
//                   id={`${optionId}-${item.id}`}
//                   min="0" // 브라우저 레벨에서 0 미만 입력을 막습니다.
//                   // 현재 state(quantities)에서 정확한 수량을 가져와 'value'에 바인딩합니다.
//                   value={quantities[optionId].items[item.id]}
//                   // input 값이 변경될 때마다 handleQuantityChange 핸들러를 호출합니다.
//                   onChange={e => handleQuantityChange(optionId, item.id, e.target.value)}
//                   style={styles.input}
//                 />
//               </li>
//             ))}
//           </ul>
//         </div>
//       ))}
//       {/* 현재 state를 JSON 문자열로 예쁘게(pretty-print) 출력하여 
//         값이 잘 변경되는지 실시간으로 확인할 수 있습니다. (디버깅용)
//       */}
//       <pre style={styles.pre}>
//         {JSON.stringify(quantities, null, 2)}
//       </pre>
//     </div>
//   );
// };

// // CSS-in-JS 방식의 간단한 스타일 객체 (별도 CSS 파일로 분리 가능)
// const styles = {
//   container: {
//     fontFamily: 'sans-serif',
//     padding: '20px',
//     backgroundColor: '#f4f4f4',
//   },
//   optionGroup: {
//     backgroundColor: '#ffffff',
//     border: '1px solid #ddd',
//     borderRadius: '8px',
//     marginBottom: '20px',
//     padding: '16px',
//     boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
//   },
//   header: {
//     marginTop: '0',
//     borderBottom: '2px solid #eee',
//     paddingBottom: '8px',
//   },
//   typeTag: {
//     fontSize: '0.8em',
//     fontWeight: 'normal',
//     color: '#666',
//     marginLeft: '10px',
//   },
//   itemList: {
//     listStyle: 'none',
//     paddingLeft: '0',
//     margin: '0',
//   },
//   itemRow: {
//     display: 'flex',
//     justifyContent: 'space-between', // 라벨과 입력을 양 끝으로
//     alignItems: 'center',
//     padding: '8px 0',
//     borderBottom: '1px solid #f0f0f0',
//   },
//   label: {
//     flex: 1, // 라벨이 남은 공간을 차지
//   },
//   input: {
//     width: '60px',
//     padding: '5px',
//     textAlign: 'center',
//     border: '1px solid #ccc',
//     borderRadius: '4px',
//     marginLeft: '10px',
//   },
//   pre: {
//     backgroundColor: '#282c34',
//     color: '#61dafb',
//     padding: '15px',
//     borderRadius: '4px',
//     overflowX: 'auto',
//   },
// };

// export default MenuOptions;
// /src/MenuAndServe.js (새 파일)

/**
 * 메뉴 및 서비스 데이터 원본
 * (useMemo 등에서 직접 사용할 수 있도록 named export)
 */
export const _menuDataCatalog = {
  dnnr_valentine: {
    name: "발렌타인 디너",
    type: "menu",
    price: 100000,
    img: "https://placehold.co/200x150/f8c0c8/633e44?text=Valentine",
    items: [
      { id: "dnn_plate_ht", name: "접시(하트, 큐피드)", defaultQuantity: 1, price: 4500 },
      { id: "dnn_napkin", name: "냅킨", defaultQuantity: 1, price: 500 },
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
    name: "Simple",
    exam: "기본 접시 등이 플라스틱으로 제공됩니다.",
    type: "service",
    price: 1000,
    items: [
      { id: "svc_plastic_plate", name: "플라스틱 접시", defaultQuantity: 1, price: 100 },
      { id: "svc_plastic_cup", name: "플라스틱 컵", defaultQuantity: 1, price: 100 },
      { id: "svc_paper_napkin", name: "종이 냅킨", defaultQuantity: 1, price: 100 },
      { id: "svc_plastic_tray", name: "플라스틱 쟁반", defaultQuantity: 1, price: 200 },
      { id: "svc_plastic_wine_glass", name: "(와인O)플라스틱 잔", defaultQuantity: 1, price: 500 },
    ],
  },
  srv_grand: {
    name: "Grand",
    exam: "기본 접시 등이 도자기류 등으로 제공됩니다.",
    type: "service",
    price: 16500,
    items: [
      { id: "svc_ceramic_plate", name: "도자기 접시", defaultQuantity: 1, price: 5000 },
      { id: "svc_ceramic_cup", name: "도자기 컵", defaultQuantity: 1, price: 5000 },
      { id: "svc_cotton_napkin", name: "흰면 냅킨", defaultQuantity: 1, price: 1000 },
      { id: "svc_wood_tray", name: "나무쟁반", defaultQuantity: 1, price: 5000 },
      { id: "svc_plastic_wine_glass", name: "(와인O)플라스틱 잔", defaultQuantity: 1, price: 500 },
    ],
  },
  srv_deluxe: {
    name: "Deluxe",
    exam: "고급진 구성으로 포장됩니다.",
    type: "service",
    price: 58000,
    items: [
      { id: "svc_vase_flowers", name: "작은 꽃병(꽃들포함)", defaultQuantity: 1, price: 25000 },
      { id: "svc_ceramic_plate", name: "도자기 접시", defaultQuantity: 1, price: 5000 },
      { id: "svc_ceramic_cup", name: "도자기 컵", defaultQuantity: 1, price: 5000 },
      { id: "svc_linen_napkin", name: "린넨 냅킨", defaultQuantity: 1, price: 3000 },
      { id: "svc_wood_tray", name: "나무쟁반", defaultQuantity: 1, price: 5000 },
      { id: "svc_glass_wine_glass", name: "(와인O)유리잔", defaultQuantity: 1, price: 15000 },
    ],
  },
};

/**
 * 데이터를 관리하는 클래스
 * (named export)
 */
export class MenuAndServe {
  #data = _menuDataCatalog;
  get(id) {
    if (!this.#data[id]) return null;
    return JSON.parse(JSON.stringify(this.#data[id]));
  }
  getMenus() {
    return Object.entries(this.#data)
      .filter(([_, d]) => d.type === "menu")
      .map(([id, d]) => ({ id, ...d }));
  }
  getServices() {
    return Object.entries(this.#data)
      .filter(([_, d]) => d.type === "service")
      .map(([id, d]) => ({ id, ...d }));
  }
}

/**
 * 클래스 인스턴스 (싱글톤)
 * (default export)
 */
const menuAndServeInstance = new MenuAndServe();
export default menuAndServeInstance;
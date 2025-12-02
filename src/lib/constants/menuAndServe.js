// 디너 세트 (dnnr_*)
export const dnnrOptions = [
  {
    id: "dnnr_valentine",
    name: "Valentine Dinner",
    description: "하트/큐피드 테마, 와인 한 병, 스테이크 등",
    price: 50000,
  },
  {
    id: "dnnr_french",
    name: "French Dinner",
    description: "커피, 와인, 샐러드, 스테이크 등",
    price: 40000,
  },
  {
    id: "dnnr_english",
    name: "English Dinner",
    description: "에그스크램블, 베이컨, 빵, 스테이크 등",
    price: 35000,
  },
  {
    id: "dnnr_feast",
    name: "Champagne Feast",
    description: "2인 샴페인, 빵, 커피, 와인, 스테이크 2개 등",
    price: 60000,
  },
];

// 서빙 스타일 (srv_*)
export const srvOptions = [
  {
    id: "srv_simple",
    name: "Simple Service",
    description: "플라스틱 접시/컵, 종이 냅킨, 플라스틱 쟁반",
    price: 0,
  },
  {
    id: "srv_grand",
    name: "Grand Service",
    description: "도자기 접시/컵, 흰 면 냅킨, 나무 쟁반",
    price: 10000,
  },
  {
    id: "srv_deluxe",
    name: "Deluxe Service",
    description: "꽃병, 도자기, 린넨 냅킨, 나무 쟁반",
    price: 20000,
  },
];

export const defaultServeId = "srv_simple";

// 결제 수단
export const paymentMethods = [
  { id: "card", name: "신용/체크카드" },
  { id: "bank", name: "계좌이체" },
  { id: "cash", name: "현금 결제" },
];

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import MenuOption from "../components/MenuOption";
import { dnnrOptions, srvOptions, defaultServeId } from "../lib/constants/menuAndServe";

// OrderPage 유즈케이스 구현
// MenuOption: 메뉴 + 서빙스타일 선택 인터페이스
// Ordered_set: 선택된 (dnnr + srv) 세트들의 배열

export default function OrderPage() {
  const navigate = useNavigate();

  // 장바구니 역할: Ordered_set
  const [Ordered_set, setOrdered_set] = useState([]);
  const [selectedSrvId, setSelectedSrvId] = useState(defaultServeId);

  // sel_dnnr + ordered_menu: 메뉴 선택해서 Ordered_set에 추가
  const ordered_menu = (selectedDnnr) => {
    const srv = srvOptions.find((s) => s.id === selectedSrvId);

    const setItem = {
      dnnr_id: selectedDnnr.id,
      dnnr_name: selectedDnnr.name,
      dnnr_price: selectedDnnr.price,
      srv_id: srv.id,
      srv_name: srv.name,
      srv_price: srv.price,
    };

    setOrdered_set((prev) => [...prev, setItem]);
  };

  // sel_srv: 서빙 스타일 선택
  const sel_srv = (srvId) => {
    setSelectedSrvId(srvId);
  };

  // 장바구니에서 세트 삭제
  const remove_set = (index) => {
    setOrdered_set((prev) => prev.filter((_, i) => i !== index));
  };

  // 총액 계산
  const calcTotalPrice = () =>
    Ordered_set.reduce(
      (sum, item) => sum + item.dnnr_price + item.srv_price,
      0
    );

  // go_buy_page: SetOption 구성해서 BuyPage로 이동
  const go_buy_page = () => {
    if (Ordered_set.length === 0) {
      alert("최소 1개 이상의 세트를 선택해주세요.");
      return;
    }

    // SetOption: 하나의 주문 덩어리 (Ordered_set + 나중에 Delivery_info가 합쳐짐)
    const SetOption = {
      Ordered_set,
      total_price: calcTotalPrice(),
    };

    navigate("/buy", { state: { SetOption } });
  };

  // 음성 주문(미구현) - 보고서 맞추기용 자리만
  const voice_order = () => {
    alert("voice_order()는 추후 음성인식 연동 예정입니다.");
  };

  const parsing_voice_order = () => {
    alert("parsing_voice_order()는 추후 음성인식 연동 예정입니다.");
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>OrderPage - MenuOption</h2>

      <button onClick={voice_order}>voice_order() 테스트</button>
      <button onClick={parsing_voice_order} style={{ marginLeft: 8 }}>
        parsing_voice_order() 테스트
      </button>

      <h3 style={{ marginTop: 20 }}>디너 세트 선택 (dnnr_*)</h3>
      {dnnrOptions.map((m) => (
        <MenuOption key={m.id} menu={m} onSelect={ordered_menu} />
      ))}

      <h3>서빙 스타일 선택 (srv_*)</h3>
      {srvOptions.map((s) => (
        <label key={s.id} style={{ display: "block" }}>
          <input
            type="radio"
            name="srv"
            value={s.id}
            checked={selectedSrvId === s.id}
            onChange={() => sel_srv(s.id)}
          />
          {s.name} (+{s.price.toLocaleString()}원) - {s.description}
        </label>
      ))}

      <h3 style={{ marginTop: 20 }}>장바구니 (Ordered_set)</h3>
      {Ordered_set.length === 0 && <p>선택된 세트가 없습니다.</p>}
      {Ordered_set.map((set, idx) => (
        <div key={idx}>
          [{idx + 1}] {set.dnnr_name} + {set.srv_name} ={" "}
          {(set.dnnr_price + set.srv_price).toLocaleString()}원
          <button onClick={() => remove_set(idx)} style={{ marginLeft: 8 }}>
            삭제
          </button>
        </div>
      ))}

      <p>총 금액: {calcTotalPrice().toLocaleString()}원</p>

      <button onClick={go_buy_page} style={{ marginTop: 10 }}>
        go_buy_page() - 결제/주소 입력으로 이동
      </button>
    </div>
  );
}

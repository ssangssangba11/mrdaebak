import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabaseClient";
import { paymentMethods } from "../lib/constants/menuAndServe";

// BuyPage: SetOption + Delivery_info 입력, Order 생성

export default function BuyPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const SetOption = state?.SetOption || null;

  if (!SetOption) {
    return (
      <div style={{ padding: 20 }}>
        <p>SetOption 정보가 없습니다. 다시 주문을 시작해주세요.</p>
        <button onClick={() => navigate("/order")}>OrderPage로 이동</button>
      </div>
    );
  }

  const [Delivery_info, setDelivery_info] = useState({
    receiver_name: "",
    address: "",
    phone: "",
    request_message: "",
  });

  const [paymentId, setPaymentId] = useState(paymentMethods[0].id);
  const [loading, setLoading] = useState(false);

  const handleDeliveryChange = (field, value) => {
    setDelivery_info((prev) => ({ ...prev, [field]: value }));
  };

  // go_order_check(setop, isBuyTrue):
  // -> orders 테이블에 Order 생성 후 PastOrderPage로 이동
  const go_order_check = async () => {
    if (
      !Delivery_info.receiver_name ||
      !Delivery_info.address ||
      !Delivery_info.phone
    ) {
      alert("수령인, 주소, 연락처를 모두 입력해주세요.");
      return;
    }

    const payment = paymentMethods.find((p) => p.id === paymentId);
    const isBuyTrue = true;

    const setop = {
      Ordered_set: SetOption.Ordered_set,
      Delivery_info,
      payment,
      total_price: SetOption.total_price,
    };

    setLoading(true);

    const { data, error } = await supabase
      .from("orders")
      .insert({
        user_id: user.id,
        setop_data: setop,
        payment_success: isBuyTrue,
        order_status: "PAID",
      })
      .select()
      .single();

    setLoading(false);

    if (error) {
      console.error(error);
      alert("주문 처리 중 오류가 발생했습니다.");
      return;
    }

    alert("주문이 완료되었습니다.");
    navigate("/", { state: { newOrderId: data.id } });
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>BuyPage - SetOption / Delivery_info</h2>

      <h3>선택한 Ordered_set</h3>
      {SetOption.Ordered_set.map((set, idx) => (
        <div key={idx}>
          [{idx + 1}] {set.dnnr_name} + {set.srv_name} ={" "}
          {(set.dnnr_price + set.srv_price).toLocaleString()}원
        </div>
      ))}
      <p>총 금액: {SetOption.total_price.toLocaleString()}원</p>

      <h3>Delivery_info</h3>
      <input
        placeholder="수령인 이름"
        value={Delivery_info.receiver_name}
        onChange={(e) => handleDeliveryChange("receiver_name", e.target.value)}
        style={{ display: "block", marginBottom: 6, width: 300 }}
      />
      <input
        placeholder="주소"
        value={Delivery_info.address}
        onChange={(e) => handleDeliveryChange("address", e.target.value)}
        style={{ display: "block", marginBottom: 6, width: 400 }}
      />
      <input
        placeholder="연락처"
        value={Delivery_info.phone}
        onChange={(e) => handleDeliveryChange("phone", e.target.value)}
        style={{ display: "block", marginBottom: 6, width: 300 }}
      />
      <input
        placeholder="요청사항 (선택)"
        value={Delivery_info.request_message}
        onChange={(e) =>
          handleDeliveryChange("request_message", e.target.value)
        }
        style={{ display: "block", marginBottom: 6, width: 400 }}
      />

      <h3>결제 수단</h3>
      {paymentMethods.map((p) => (
        <label key={p.id} style={{ display: "block" }}>
          <input
            type="radio"
            name="payment"
            value={p.id}
            checked={paymentId === p.id}
            onChange={() => setPaymentId(p.id)}
          />
          {p.name}
        </label>
      ))}

      <button onClick={go_order_check} disabled={loading}>
        {loading ? "주문 처리중..." : "go_order_check() - 주문 확정"}
      </button>
    </div>
  );
}

// src/components/UI_Customer/BuyPage.jsx
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../context/AuthContext";

export default function BuyPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  // ✅ OrderPage에서 넘겨준 장바구니(메뉴 세트들)
  const orderedSet = location.state?.orderedSet ?? [];

  // 배송 정보 상태
  const [deliveryInfo, setDeliveryInfo] = useState({
    name: "",
    address: "",
    phone: "",
    request: "",
  });

  // 결제 수단
  const [paymentMethod, setPaymentMethod] = useState("card"); // "card" | "bank" | "cash"

  // 총 금액 계산
  const calcTotalPrice = () => {
    return orderedSet.reduce((sum, item) => sum + (item.price ?? 0), 0);
  };

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setDeliveryInfo((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleOrderSubmit = async () => {
    try {
      console.log("== 주문 제출 시작 ==");
      console.log("orderedSet:", orderedSet);
      console.log("deliveryInfo:", deliveryInfo);
      console.log("paymentMethod:", paymentMethod);
      console.log("user:", user);

      if (!user) {
        alert("로그인 정보가 없습니다. 다시 로그인해 주세요.");
        return;
      }

      if (orderedSet.length === 0) {
        alert("장바구니가 비어 있습니다. 먼저 메뉴를 담아 주세요.");
        return;
      }

      if (!deliveryInfo.name || !deliveryInfo.address || !deliveryInfo.phone) {
        alert("수령인, 주소, 연락처를 모두 입력해 주세요.");
        return;
      }

      const payload = {
        user_id: user.id, // orders 테이블 실제 컬럼명
        setop_data: {
          ordered_set: orderedSet,
          total_price: calcTotalPrice(),
          delivery_info: deliveryInfo,
          payment_method: paymentMethod,
        }, // jsonb 컬럼
        payment_success: true,
        order_status: "PAID",
      };

      console.log("insert payload:", payload);

      const { data, error } = await supabase
        .from("orders")
        .insert(payload)
        .select();

      console.log("insert 결과:", { data, error });

      if (error) {
        console.error("주문 insert 에러:", error);
        alert("주문 저장 중 오류가 발생했습니다. 콘솔을 확인해 주세요.");
        return;
      }

      alert("주문이 저장되었습니다!");
      navigate("/"); // 과거 주문 내역 화면으로 이동
    } catch (err) {
      console.error("예상치 못한 오류:", err);
      alert("알 수 없는 오류가 발생했습니다.");
    }
  };

  // 장바구니가 비어 있을 때
  if (orderedSet.length === 0) {
    return (
      <div style={{ padding: "16px" }}>
        <h2>결제 / 배송 정보</h2>
        <p>장바구니 정보가 없습니다. 먼저 주문 페이지에서 메뉴를 담아 주세요.</p>
        <button type="button" onClick={() => navigate("/order")}>
          주문 페이지로 이동
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: "16px", maxWidth: "600px", margin: "0 auto" }}>
      <h2>결제 / 배송 정보</h2>

      {/* 주문 요약 */}
      <section style={{ marginBottom: "16px" }}>
        <h3>주문 요약</h3>
        <ul>
          {orderedSet.map((item, idx) => (
            <li key={idx}>
              {item.dinnerName} + {item.serveName} -{" "}
              {(item.price ?? 0).toLocaleString()}원
            </li>
          ))}
        </ul>
        <p>
          <strong>총 금액:</strong> {calcTotalPrice().toLocaleString()}원
        </p>
      </section>

      {/* 배송 정보 입력 */}
      <section style={{ marginBottom: "16px" }}>
        <h3>배송 정보</h3>
        <div style={{ marginBottom: "8px" }}>
          <label>
            수령인 이름:
            <input
              type="text"
              value={deliveryInfo.name}
              onChange={handleChange("name")}
              style={{ marginLeft: "8px", width: "100%" }}
            />
          </label>
        </div>
        <div style={{ marginBottom: "8px" }}>
          <label>
            주소:
            <input
              type="text"
              value={deliveryInfo.address}
              onChange={handleChange("address")}
              style={{ marginLeft: "8px", width: "100%" }}
            />
          </label>
        </div>
        <div style={{ marginBottom: "8px" }}>
          <label>
            연락처:
            <input
              type="text"
              value={deliveryInfo.phone}
              onChange={handleChange("phone")}
              style={{ marginLeft: "8px", width: "100%" }}
            />
          </label>
        </div>
        <div style={{ marginBottom: "8px" }}>
          <label>
            요청사항:
            <textarea
              value={deliveryInfo.request}
              onChange={handleChange("request")}
              style={{ marginLeft: "8px", width: "100%", minHeight: "60px" }}
            />
          </label>
        </div>
      </section>

      {/* 결제 수단 */}
      <section style={{ marginBottom: "16px" }}>
        <h3>결제 수단</h3>
        <select
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value)}
        >
          <option value="card">신용/체크카드</option>
          <option value="bank">계좌이체</option>
          <option value="cash">현금 결제</option>
        </select>
      </section>

      <button type="button" onClick={handleOrderSubmit}>
        go_order_check() - 주문 확정
      </button>
    </div>
  );
}

// src/components/UI_Customer/BuyPage.jsx

import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { supabase } from "../../Server";

function BuyPage() {
  const location = useLocation();
  const navigate = useNavigate();

  // OrderPage에서 넘어온 주문 세트
  const orderedSet = location.state?.orderedSet ?? [];

  // 배송 / 결제 정보 상태
  const [deliveryInfo, setDeliveryInfo] = useState({
    name: "",
    address: "",
    phone: "",
    request: "",
  });

  const [paymentMethod, setPaymentMethod] = useState("card"); // card | bank

  // 총 금액 계산
  const totalPrice = orderedSet.reduce(
    (sum, item) => sum + (item?.price ?? 0),
    0
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDeliveryInfo((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // uuid 생성 (브라우저 지원 없으면 fallback)
  const generateUuid = () => {
    if (window.crypto?.randomUUID) return window.crypto.randomUUID();
    // fallback – uuid 형식까진 아니어도 Postgres가 캐스팅 가능하게 대충 만듦
    const rnd = Math.random().toString(16).slice(2);
    const now = Date.now().toString(16);
    return `${rnd.slice(0, 8)}-${rnd.slice(8, 12)}-4${rnd
      .slice(12, 15)
      .padEnd(3, "0")}-${((Math.random() * 4) | 8).toString(16)}${rnd
      .slice(15, 18)
      .padEnd(3, "0")}-${now.padEnd(12, "0")}`.slice(0, 36);
  };

  const handleOrderSubmit = async () => {
    // 장바구니 비었는지 체크
    if (!orderedSet.length) {
      alert("장바구니가 비어 있습니다.");
      return;
    }

    // 필수 입력값 체크
    if (!deliveryInfo.name || !deliveryInfo.address || !deliveryInfo.phone) {
      alert("수령인 이름, 주소, 연락처를 모두 입력해 주세요.");
      return;
    }

    console.log("== 주문 제출 시작 ==");
    console.log("orderedSet:", orderedSet);
    console.log("deliveryInfo:", deliveryInfo);
    console.log("paymentMethod:", paymentMethod);

    // DB에 넣을 JSON 구조 (예전 orders 데이터와 최대한 비슷하게 구성)
    const menuForDb = orderedSet.map((item) => ({
      options: `${item.dinnerName} / ${item.serveName} 1세트`,
      menuName: item.dinnerName,
      serviceName: item.serveName,
      price: item.price,
    }));

    const setop_data = {
      menu: menuForDb,
      deliveryInfo: {
        name: deliveryInfo.name,
        address: deliveryInfo.address,
        phone: deliveryInfo.phone,
        request: deliveryInfo.request,
      },
    };

    // orders 테이블 스키마에 맞춘 payload
    const payload = {
      order_id: generateUuid(),                  // uuid
      order_date: new Date().toISOString(),      // timestamptz
      setop_data,                                // jsonb
      payment_success: true,                     // 결제 성공이라고 가정
      order_status: "ordered",                   // 초기 상태
      finished_cook: false,                      // 아직 조리 안 됨
      selected_deliver: paymentMethod === "card" ? 1 : 2, // 대충 1/2로 구분
      got_order: true,                           // 주문 접수 완료
    };

    console.log("insert payload:", payload);

    const { data, error } = await supabase
      .from("orders")
      .insert([payload])
      .select();

    console.log("insert 결과:", { data, error });

    if (error) {
      console.error("주문 insert 에러:", error);
      alert(
        "주문 저장 중 오류가 발생했습니다.\n개발자도구 콘솔의 에러 메시지를 캡쳐해서 팀원이랑 같이 확인해 주세요."
      );
      return;
    }

    alert("주문이 저장되었습니다!");
    navigate("/"); // 메인으로 이동 (필요하면 다른 페이지로)
  };

  if (!orderedSet.length) {
    return (
      <div style={{ padding: "20px" }}>
        <h1>결제 / 배송 정보</h1>
        <p>장바구니가 비어 있습니다.</p>
      </div>
    );
  }

  return (
    <div style={{ padding: "20px" }}>
      <h1>결제 / 배송 정보</h1>

      <h2>주문 요약</h2>
      <ul>
        {orderedSet.map((item, idx) => (
          <li key={`${item.dinnerId}-${item.serveId}-${idx}`}>
            {item.dinnerName} + {item.serveName} -{" "}
            {item.price.toLocaleString()}원
          </li>
        ))}
      </ul>
      <p>총 금액: {totalPrice.toLocaleString()}원</p>

      <h2>배송 정보</h2>
      <div>
        <div>
          <label>
            수령인 이름:&nbsp;
            <input
              type="text"
              name="name"
              value={deliveryInfo.name}
              onChange={handleChange}
            />
          </label>
        </div>
        <div>
          <label>
            주소:&nbsp;
            <input
              type="text"
              name="address"
              value={deliveryInfo.address}
              onChange={handleChange}
            />
          </label>
        </div>
        <div>
          <label>
            연락처:&nbsp;
            <input
              type="text"
              name="phone"
              value={deliveryInfo.phone}
              onChange={handleChange}
            />
          </label>
        </div>
        <div>
          <label>
            요청사항:&nbsp;
            <input
              type="text"
              name="request"
              value={deliveryInfo.request}
              onChange={handleChange}
            />
          </label>
        </div>
      </div>

      <h2>결제 수단</h2>
      <select
        value={paymentMethod}
        onChange={(e) => setPaymentMethod(e.target.value)}
      >
        <option value="card">신용/체크카드</option>
        <option value="bank">계좌이체</option>
      </select>

      <div style={{ marginTop: "20px" }}>
        <button onClick={handleOrderSubmit}>
          go_order_check() - 주문 확정
        </button>
      </div>
    </div>
  );
}

export default BuyPage;

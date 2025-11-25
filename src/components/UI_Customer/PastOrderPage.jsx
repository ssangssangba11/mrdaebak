// src/components/UI_Customer/PastOrderPage.jsx

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../context/AuthContext";

// 과거 주문 내역 페이지
export default function PastOrderPage() {
  const { user } = useAuth(); // 지금은 필터에 안 쓰지만, 나중을 위해 남겨둠
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  // 주문 목록 불러오기
  const fetchOrders = async () => {
    console.log("== 과거 주문 조회 시작 ==");

    try {
      setLoading(true);
      setErrorMsg("");

      // ⚠️ orders 테이블에는 user_id 컬럼이 없으므로
      //    그냥 전체 주문을 가져온다. (팀 과제면 이 부분은 팀이랑 상의)
      const { data, error } = await supabase
        .from("orders")
        .select("order_id, order_date, setop_data, payment_success, order_status")
        .order("order_date", { ascending: false });

      console.log("select 결과:", { data, error });

      if (error) {
        console.error("주문 조회 에러:", error);
        setErrorMsg("주문 내역을 불러오는 중 오류가 발생했습니다.");
        return;
      }

      // setop_data(jsonb) 안에 들어있는 menu / deliveryInfo 꺼내서
      // 화면에서 쓰기 좋게 가공
      const mapped =
        (data ?? []).map((row) => {
          const json = row.setop_data || {};
          const menuArr = json.menu || [];
          const deliveryInfo = json.deliveryInfo || {};

          const menuSummary = menuArr
            .map(
              (m) =>
                `${m.serviceName ?? ""} - ${m.menuName ?? ""} (${m.options ?? ""})`
            )
            .join(" / ");

          return {
            id: row.order_id,
            orderDate: row.order_date,
            paymentSuccess: row.payment_success,
            orderStatus: row.order_status,
            menuSummary,
            deliveryName: deliveryInfo.name || "",
            deliveryAddress: deliveryInfo.address || "",
          };
        });

      setOrders(mapped);
    } catch (err) {
      console.error("주문 조회 중 예외 발생:", err);
      setErrorMsg("주문 내역을 불러오는 중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h1>과거 주문 내역</h1>

      {/* 상단 버튼들 */}
      <div style={{ marginBottom: "16px" }}>
        <button onClick={() => navigate("/")}>메인으로</button>{" "}
        <button onClick={() => navigate("/order")}>주문하기</button>{" "}
        <button onClick={fetchOrders}>새로고침</button>
      </div>

      {/* 상태 표시 */}
      {loading && <p>주문 내역을 불러오는 중입니다...</p>}
      {!loading && errorMsg && (
        <p style={{ color: "red" }}>{errorMsg}</p>
      )}
      {!loading && !errorMsg && orders.length === 0 && (
        <p>주문 내역이 없습니다.</p>
      )}

      {/* 주문 리스트 */}
      {!loading && !errorMsg && orders.length > 0 && (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {orders.map((order) => (
            <li
              key={order.id}
              style={{
                border: "1px solid #ccc",
                borderRadius: "8px",
                padding: "12px",
                marginBottom: "12px",
              }}
            >
              <div>
                <strong>주문번호:</strong> {order.id}
              </div>
              <div>
                <strong>주문시간:</strong>{" "}
                {order.orderDate
                  ? new Date(order.orderDate).toLocaleString("ko-KR")
                  : "-"}
              </div>
              <div>
                <strong>수령인 / 주소:</strong>{" "}
                {order.deliveryName} / {order.deliveryAddress}
              </div>
              <div>
                <strong>메뉴:</strong> {order.menuSummary}
              </div>
              <div>
                <strong>결제 결과:</strong>{" "}
                {order.paymentSuccess ? "결제 성공" : "결제 실패"}
              </div>
              <div>
                <strong>주문 상태:</strong> {order.orderStatus}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

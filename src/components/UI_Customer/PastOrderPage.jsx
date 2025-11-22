// src/components/UI_Customer/PastOrderPage.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../context/AuthContext";

export default function PastOrderPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const fetchOrders = async () => {
    if (!user) return;
    setLoading(true);
    setMessage("");

    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("과거 주문 조회 에러:", error);
      setMessage("주문 내역을 불러오는 중 오류가 발생했습니다.");
    } else {
      setOrders(data || []);
      if (!data || data.length === 0) {
        setMessage("과거 주문 내역이 없습니다.");
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchOrders();
  }, [user]);

  if (!user) {
    // 혹시 로그아웃 상태에서 들어오면 로그인 페이지로
    navigate("/");
    return null;
  }

  return (
    <div style={{ padding: 20 }}>
      <h1>과거 주문 내역</h1>

      {/* ✅ 여기 상단에 메인/주문하기 버튼 추가 */}
      <div style={{ marginBottom: 12 }}>
        <button onClick={() => navigate("/")}>메인으로</button>
        <button
          style={{ marginLeft: 8 }}
          onClick={() => navigate("/order")}
        >
          주문하기
        </button>
        <button
          style={{ marginLeft: 8 }}
          onClick={fetchOrders}
        >
          새로고침
        </button>
      </div>

      {loading && <p>불러오는 중...</p>}
      {message && <p>{message}</p>}

      {orders.map((order) => {
        const setop = order.setop_data || {};
        const orderedSet = setop.ordered_set || [];
        const deliveryInfo = setop.delivery_info || {};
        const totalPrice = setop.total_price ?? 0;

        return (
          <div
            key={order.id}
            style={{
              border: "1px solid #ccc",
              borderRadius: 4,
              padding: 12,
              marginBottom: 16,
            }}
          >
            <p>
              <strong>주문 ID:</strong> {order.id}
            </p>
            <p>
              <strong>주문 일시:</strong>{" "}
              {new Date(order.created_at).toLocaleString()}
            </p>
            <p>
              <strong>주문 상태:</strong> {order.order_status}
            </p>
            <p>
              <strong>총 금액:</strong> {totalPrice}원
            </p>

            <p>
              <strong>배송지:</strong> {deliveryInfo.address || "-"}
            </p>
            <p>
              <strong>수령인:</strong> {deliveryInfo.name || "-"}
            </p>
            <p>
              <strong>연락처:</strong> {deliveryInfo.phone || "-"}
            </p>

            <p>
              <strong>주문한 세트:</strong>
            </p>
            <ul>
              {orderedSet.map((item, idx) => (
                <li key={idx}>
                  {item.setName} + {item.serveName} = {item.price}원
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

// src/components/UI_Customer/PastOrderPage.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../context/AuthContext";

export default function PastOrderPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [myReviews, setMyReviews] = useState([]); // ✅ 내 리뷰들
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // 주문 내역 + 내가 쓴 리뷰 불러오기
  const fetchOrdersAndReviews = async () => {
    if (!user) return;
    setLoading(true);
    setMessage("");

    try {
      // 1) 주문 목록
      const { data: ordersData, error: ordersError } = await supabase
        .from("orders")
        .select("*")
        .order("order_date", { ascending: false });

      if (ordersError) throw ordersError;

      // 2) 내가 쓴 리뷰 목록 (order_id만 있으면 됨)
      const { data: reviewsData, error: reviewsError } = await supabase
        .from("reviews")
        .select("id, order_id")
        .eq("user_id", user.id);

      if (reviewsError) throw reviewsError;

      setOrders(ordersData || []);
      setMyReviews(reviewsData || []);
    } catch (err) {
      console.error("주문/리뷰 조회 에러:", err);
      setMessage("주문 내역을 불러오는 중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      setMessage("로그인이 필요합니다.");
      return;
    }
    fetchOrdersAndReviews();
  }, [user]);

  const formatDate = (iso) => {
    if (!iso) return "-";
    const d = new Date(iso);
    return d.toLocaleString("ko-KR");
  };

  // setop_data(JSONB)에 들어있는 메뉴 정보 읽기
  const getMenuText = (row) => {
    try {
      if (!row.setop_data) return "메뉴 정보 없음";

      const parsed =
        typeof row.setop_data === "string"
          ? JSON.parse(row.setop_data)
          : row.setop_data;

      // 새 구조: { orderedSet: [...] }
      if (parsed.orderedSet && Array.isArray(parsed.orderedSet)) {
        return parsed.orderedSet
          .map(
            (item) =>
              `${item.serveName ?? "서비스"} - ${item.setName ?? "세트"}`
          )
          .join(", ");
      }

      // 예전 구조: { menu: [ { serviceName, menuName, ... } ] }
      if (parsed.menu && Array.isArray(parsed.menu)) {
        return parsed.menu
          .map(
            (m) => `${m.serviceName ?? "서비스"} - ${m.menuName ?? "메뉴"}`
          )
          .join(", ");
      }

      // 그 외 구조면 그냥 JSON 문자열로 표시
      return JSON.stringify(parsed);
    } catch (e) {
      console.error("메뉴 파싱 에러:", e);
      return "메뉴 정보 오류";
    }
  };

  // 특정 주문에 대해 내가 이미 리뷰를 썼는지 체크
  const hasMyReviewForOrder = (orderId) => {
    if (!orderId) return false;
    return myReviews.some((r) => r.order_id === orderId);
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>과거 주문 내역 / 내가 쓴 리뷰</h1>

      <div style={{ marginBottom: 16 }}>
        <button onClick={() => navigate("/")}>메인으로</button>
        <button
          onClick={() => navigate("/order")}
          style={{ marginLeft: 8 }}
        >
          주문하기
        </button>
        <button
          onClick={fetchOrdersAndReviews}
          style={{ marginLeft: 8 }}
        >
          주문 내역 새로고침
        </button>
        <button
          onClick={() => navigate("/my-reviews")}
          style={{ marginLeft: 8 }}
        >
          내가 쓴 리뷰 보기
        </button>
      </div>

      <h2>주문 내역</h2>

      {loading && <p>주문 내역을 불러오는 중입니다...</p>}
      {message && <p>{message}</p>}

      {!loading && !message && orders.length === 0 && (
        <p>주문 내역이 없습니다.</p>
      )}

      <ul>
        {orders.map((order) => {
          const orderKey = order.order_id ?? order.id; // PK가 order_id든 id든 대응
          const alreadyReviewed = hasMyReviewForOrder(orderKey);

          return (
            <li key={orderKey} style={{ marginBottom: 24 }}>
              <p>주문 ID: {orderKey}</p>
              <p>주문일시: {formatDate(order.order_date || order.created_at)}</p>
              <p>결제 성공 여부: {order.payment_success ? "성공" : "실패"}</p>
              <p>주문 상태: {order.order_status}</p>
              <p>메뉴: {getMenuText(order)}</p>

              {/* 🔻 여기서 리뷰 여부에 따라 분기 */}
              {alreadyReviewed ? (
                <p style={{ marginTop: 8, fontWeight: "bold" }}>
                  이미 리뷰 작성됨
                </p>
              ) : (
                <button
                  style={{ marginTop: 8 }}
                  onClick={() => navigate(`/review/${orderKey}`)}
                >
                  리뷰 쓰기
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

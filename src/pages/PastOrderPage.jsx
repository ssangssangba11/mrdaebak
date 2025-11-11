// src/pages/PastOrderPage.jsx
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";   // ✅ 로그아웃 위해 추가
import { useAuth } from "../context/AuthContext";

export default function PastOrderPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState([]);

  // 과거 주문 로드
  const load_past_ordered = async () => {
    const { data: orderData } = await supabase
      .from("orders")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    const { data: reviewData } = await supabase
      .from("reviews")
      .select("*")
      .eq("user_id", user.id);

    setOrders(orderData || []);
    setReviews(reviewData || []);
  };

  useEffect(() => {
    load_past_ordered();
  }, [user]);

  // 주문의 SetOption(payload) 추출
  const get_setoption = (order) => order.setop_data || null;

  // 과거 주문 기반 재주문 (QuickMenuOption)
  const go_buy_page = (order) => {
    const setop = get_setoption(order);
    if (!setop) return;
    const SetOption = {
      Ordered_set: setop.Ordered_set || [],
      total_price: setop.total_price || 0,
    };
    navigate("/buy", { state: { SetOption } });
  };

  const getReviewByOrder = (orderId) =>
    reviews.find((r) => r.order_id === orderId) || null;

  // ✅ 실제 로그아웃 동작 (핵심 수정)
  const handleAccountLogout = async () => {
    await supabase.auth.signOut(); // 세션 종료
    navigate("/auth");             // 로그인 페이지로 이동
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>PastOrderPage - 과거 주문 이력</h2>

      <div style={{ marginBottom: 16 }}>
        <button onClick={() => navigate("/order")}>주문하기</button>
        {/* ✅ 이전: navigate("/auth")만 하던 버튼 → 실제 로그아웃로 변경 */}
        <button onClick={handleAccountLogout} style={{ marginLeft: 8 }}>
          계정 / 로그아웃
        </button>
        {location.state?.newOrderId && (
          <span style={{ marginLeft: 12 }}>
            ✅ 주문 {location.state.newOrderId} 이(가) 추가되었습니다.
          </span>
        )}
      </div>

      {orders.length === 0 && <p>아직 주문 이력이 없습니다.</p>}

      {orders.map((order) => {
        const setop = get_setoption(order);
        const review = getReviewByOrder(order.id);

        return (
          <div
            key={order.id}
            style={{
              border: "1px solid #ccc",
              padding: 12,
              marginBottom: 10,
              maxWidth: 650,
            }}
          >
            <p>
              주문 ID: {order.id} | 상태: {order.order_status} |{" "}
              {new Date(order.created_at).toLocaleString()}
            </p>

            {setop?.Ordered_set && (
              <>
                <p>세트 구성:</p>
                <ul>
                  {setop.Ordered_set.map((s, idx) => (
                    <li key={idx}>
                      {s.dnnr_name} + {s.srv_name} ={" "}
                      {(s.dnnr_price + s.srv_price).toLocaleString()}원
                    </li>
                  ))}
                </ul>
              </>
            )}

            {setop?.Delivery_info && (
              <p>
                배송: {setop.Delivery_info.address} /{" "}
                {setop.Delivery_info.receiver_name} /{" "}
                {setop.Delivery_info.phone}
              </p>
            )}

            {setop?.total_price && (
              <p>총 금액: {setop.total_price.toLocaleString()}원</p>
            )}

            <div style={{ marginTop: 8 }}>
              <button onClick={() => go_buy_page(order)}>
                QuickMenuOption() - 다시 주문
              </button>

              {review ? (
                <span style={{ marginLeft: 8 }}>
                  이미 리뷰 작성: ★{review.rating} / {review.comment}
                </span>
              ) : (
                <button
                  onClick={() => navigate(`/review/${order.id}`)}
                  style={{ marginLeft: 8 }}
                >
                  리뷰 남기기 (Rate&Review)
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// src/components/UI_Customer/MyReviewsPage.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../context/AuthContext";

export default function MyReviewsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!user) return;

    const fetchMyReviews = async () => {
      setLoading(true);
      setErrorMsg("");

      // ✅ 현재 로그인한 유저가 쓴 리뷰만 가져오기
      const { data, error } = await supabase
        .from("reviews")
        .select("id, order_id, rating, content, created_at")
        .eq("user_id", user.id)              // ★ 여기 한 줄이 핵심
        .order("created_at", { ascending: false });

      if (error) {
        console.error("내가 쓴 리뷰 조회 에러:", error);
        setErrorMsg(
          "내가 쓴 리뷰를 불러오는 중 오류가 발생했습니다. (reviews 테이블 구조를 확인해 주세요)"
        );
      } else {
        setReviews(data || []);
      }

      setLoading(false);
    };

    fetchMyReviews();
  }, [user]);

  const goHome = () => navigate("/");
  const goOrder = () => navigate("/order");
  const goPastOrders = () => navigate("/past-orders");
  const reload = () => window.location.reload();

  return (
    <div style={{ padding: 20 }}>
      <h1>내가 쓴 리뷰</h1>

      <div style={{ marginBottom: 16 }}>
        <button onClick={goHome}>메인으로</button>
        <button onClick={goOrder} style={{ marginLeft: 8 }}>
          주문하기
        </button>
        <button onClick={goPastOrders} style={{ marginLeft: 8 }}>
          과거 주문 내역
        </button>
        <button onClick={reload} style={{ marginLeft: 8 }}>
          새로고침
        </button>
      </div>

      {loading ? (
        <p>불러오는 중...</p>
      ) : errorMsg ? (
        <p>{errorMsg}</p>
      ) : reviews.length === 0 ? (
        <p>작성한 리뷰가 아직 없습니다.</p>
      ) : (
        <ul>
          {reviews.map((r) => (
            <li key={r.id} style={{ marginBottom: 16 }}>
              <div>리뷰 ID: {r.id}</div>
              <div>주문 ID: {r.order_id}</div>
              <div>평점: {r.rating}</div>
              <div>내용: {r.content}</div> {/* content 컬럼 */}
              {r.created_at && (
                <div>
                  작성일: {new Date(r.created_at).toLocaleString("ko-KR")}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

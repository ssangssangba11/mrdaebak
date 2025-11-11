import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../context/AuthContext";

export default function ReviewPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [existingReview, setExistingReview] = useState(null);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase
        .from("reviews")
        .select("*")
        .eq("order_id", orderId)
        .eq("user_id", user.id)
        .maybeSingle();
      setExistingReview(data || null);
    };
    load();
  }, [orderId, user]);

  // submit_review(): Rate&Review 저장
  const submit_review = async () => {
    if (!rating) {
      alert("평점을 입력해주세요.");
      return;
    }

    const { error } = await supabase.from("reviews").insert({
      order_id: orderId,
      user_id: user.id,
      rating,
      comment,
    });

    if (error) {
      if (error.code === "23505") {
        alert("이미 리뷰를 작성한 주문입니다.");
      } else {
        alert("리뷰 저장 오류: " + error.message);
      }
      return;
    }

    alert("리뷰가 저장되었습니다.");
    navigate("/");
  };

  if (existingReview) {
    return (
      <div style={{ padding: 20 }}>
        <h2>이미 작성한 리뷰</h2>
        <p>주문 ID: {orderId}</p>
        <p>★{existingReview.rating}</p>
        <p>{existingReview.comment}</p>
        <button onClick={() => navigate("/")}>돌아가기</button>
      </div>
    );
  }

  return (
    <div style={{ padding: 20 }}>
      <h2>Rate&Review - 리뷰 작성</h2>
      <p>주문 ID: {orderId}</p>

      <label>
        평점 (1~5):{" "}
        <input
          type="number"
          min="1"
          max="5"
          value={rating}
          onChange={(e) => setRating(Number(e.target.value))}
        />
      </label>

      <div>
        <textarea
          rows={4}
          cols={40}
          placeholder="후기를 입력해주세요."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
      </div>

      <button onClick={submit_review}>submit_review()</button>
      <button onClick={() => navigate("/")} style={{ marginLeft: 8 }}>
        취소
      </button>
    </div>
  );
}

// src/components/UI_Customer/ReviewPage.jsx
import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../lib/supabaseClient";

export default function ReviewPage() {
  const { orderId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [rating, setRating] = useState(5);
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      alert("로그인이 필요합니다.");
      navigate("/auth");
      return;
    }

    try {
      setIsSubmitting(true);

      // ✅ reviews 테이블에 user_id 포함해서 insert
      const { error } = await supabase.from("reviews").insert({
        order_id: orderId, // 주문 ID (uuid 문자열)
        user_id: user.id,  // 현재 로그인한 유저 ID
        rating,
        content,
      });

      if (error) {
        console.error(error);
        alert("리뷰 저장 중 오류가 발생했습니다.");
        return;
      }

      alert("리뷰가 등록되었습니다.");
      navigate("/my-reviews");
    } catch (err) {
      console.error(err);
      alert("알 수 없는 오류가 발생했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ padding: "24px" }}>
      <h1>리뷰 작성 (주문 ID: {orderId})</h1>

      <form onSubmit={handleSubmit}>
        <section style={{ marginBottom: "12px" }}>
          <label>
            평점:
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              style={{ marginLeft: "8px" }}
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        </section>

        <section style={{ marginBottom: "12px" }}>
          <textarea
            rows={4}
            style={{ width: "100%" }}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="리뷰 내용을 적어 주세요."
            required
          />
        </section>

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "등록 중..." : "리뷰 등록"}
        </butto

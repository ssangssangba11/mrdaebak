// src/pages/AuthPage.jsx
import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function AuthPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState("customer");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // 회원가입 추가 필드
  const [address, setAddress] = useState("");
  const [creditCard, setCreditCard] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (user) navigate("/");
  }, [user, navigate]);

  const isEmailFormat = (value) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(value);
  };

  const handleAuth = async () => {
    setMessage("");

    if (!email || !password) {
      setMessage("이메일과 비밀번호를 입력하세요.");
      return;
    }

    if (!isLogin && !isEmailFormat(email)) {
      setMessage("아이디가 이메일 형태여야 합니다.");
      return;
    }

    // 관리자 로그인 미구현
    if (role === "admin") {
      setMessage("관리자 로그인은 아직 구현되지 않았습니다.");
      return;
    }

    try {
      setLoading(true);

      if (isLogin) {
        // 로그인 처리
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          setMessage("아이디 혹은 비밀번호가 틀렸습니다.");
          return;
        }

        setMessage("로그인 성공!");
      } else {
        // 회원가입 처리
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });

        if (error) {
          if (
            error.message.includes("Password should be at least 6 characters")
          ) {
            setMessage("비밀번호는 최소 6자 이상이어야 합니다.");
          } else {
            setMessage("회원가입 오류: " + error.message);
          }
          return;
        }

        const authUser = data.user;

        // Users 테이블에 추가 정보 저장
        const { error: insertError } = await supabase.from("Users").insert({
          id: authUser.id,
          email,
          address,
          credit_card: creditCard,
        });

        if (insertError) {
          console.error(insertError);
          setMessage("추가 정보 저장 중 오류 발생");
          return;
        }

        setMessage("회원가입 완료!");
      }
    } catch (err) {
      setMessage("에러: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setMessage("로그아웃 완료");
  };

  if (user) {
    return (
      <div style={{ padding: 20 }}>
        <h2>로그인됨</h2>
        <p>UID: {user.id}</p>
        <button onClick={() => navigate("/past-orders")}>과거 주문 내역</button>
        <button onClick={() => navigate("/order")} style={{ marginLeft: 8 }}>
          주문하기
        </button>
        <button onClick={handleLogout} style={{ marginLeft: 8 }}>
          로그아웃
        </button>
        {message && <p style={{ marginTop: 10 }}>{message}</p>}
      </div>
    );
  }

  return (
    <div style={{ padding: 20 }}>
      <h1>{isLogin ? "로그인" : "회원가입"}</h1>

      {/* 고객 / 관리자 선택 */}
      <div style={{ marginBottom: 10 }}>
        <label style={{ marginRight: 10 }}>
          <input
            type="radio"
            name="role"
            value="customer"
            checked={role === "customer"}
            onChange={() => {
              setRole("customer");
              setMessage("");
            }}
          />
          고객
        </label>
        <label>
          <input
            type="radio"
            name="role"
            value="admin"
            checked={role === "admin"}
            onChange={() => {
              setRole("admin");
              setMessage("관리자 로그인은 미구현입니다.");
            }}
          />
          관리자
        </label>
      </div>

      <input
        placeholder="이메일"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        style={{ display: "block", marginBottom: 8, width: 260 }}
      />
      <input
        placeholder="비밀번호"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        style={{ display: "block", marginBottom: 8, width: 260 }}
      />

      {!isLogin && (
        <>
          <input
            placeholder="주소"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            style={{ display: "block", marginBottom: 8, width: 260 }}
          />

          <input
            placeholder="신용카드 번호 (예: 1234-1234-1234-1234)"
            value={creditCard}
            onChange={(e) => setCreditCard(e.target.value)}
            style={{ display: "block", marginBottom: 8, width: 260 }}
          />
        </>
      )}

      <button onClick={handleAuth} disabled={loading}>
        {loading ? "처리중..." : isLogin ? "로그인" : "회원가입"}
      </button>

      <div style={{ marginTop: 10 }}>
        <span
          style={{ color: "blue", cursor: "pointer" }}
          onClick={() => {
            setIsLogin(!isLogin);
            setMessage("");
          }}
        >
          {isLogin ? "회원가입 하기" : "로그인으로 돌아가기"}
        </span>
      </div>

      {message && <p style={{ marginTop: 10 }}>{message}</p>}
    </div>
  );
}

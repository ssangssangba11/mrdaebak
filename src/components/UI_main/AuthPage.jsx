// src/pages/AuthPage.jsx
import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function AuthPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState("customer"); // "customer" | "admin"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (user) navigate("/");
  }, [user, navigate]);

  // 이메일 형식 체크
  const isEmailFormat = (value) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(value);
  };

  const handleAuth = async () => {
    setMessage("");

    if (!email || !password) {
      setMessage("이메일과 비밀번호를 모두 입력하세요.");
      return;
    }

    // 관리자 모드는 현재 미구현 (UI 분리만)
    if (role === "admin") {
      setMessage(
        "관리자 로그인은 별도 구현 예정입니다. (현재는 고객 로그인만 지원)"
      );
      return;
    }

    // 회원가입 시 이메일 형식 체크
    if (!isLogin && !isEmailFormat(email)) {
      setMessage("아이디가 이메일 형태여야 합니다.");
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
          // 로그인 실패 시 고정 문구
          setMessage("아이디 혹은 비밀번호가 틀렸습니다.");
          return;
        }

        setMessage("고객 로그인 성공!");
      } else {
        // 회원가입 처리
        const { error } = await supabase.auth.signUp({
          email,
          password,
        });

        if (error) {
          // 비밀번호 길이 오류 한글화
          if (
            error.message &&
            error.message.includes(
              "Password should be at least 6 characters"
            )
          ) {
            setMessage("비밀번호는 최소 6자 이상이어야 합니다.");
          } else {
            setMessage("회원가입 오류: " + error.message);
          }
          return;
        }

        setMessage(
          "고객 회원가입 완료! (이메일 인증 설정에 따라 메일 확인 필요)"
        );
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

  // 이미 로그인된 상태
  if (user) {
    return (
      <div style={{ padding: 20 }}>
        <h2>로그인됨 (고객)</h2>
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

  // 로그인 / 회원가입 폼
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
              setMessage(
                "관리자 로그인은 아직 구현 전입니다. (UI만 분리)"
              );
            }}
          />
          관리자
        </label>
      </div>

      <input
        style={{ display: "block", marginBottom: 8, width: 260 }}
        placeholder="아이디 (이메일)"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        style={{ display: "block", marginBottom: 8, width: 260 }}
        placeholder="비밀번호"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <button onClick={handleAuth} disabled={loading}>
        {loading
          ? "처리중..."
          : isLogin
          ? role === "admin"
            ? "관리자 로그인 (미구현)"
            : "고객 로그인"
          : role === "admin"
          ? "관리자 회원가입 (미구현)"
          : "고객 회원가입"}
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

// import OrderAct from "./Customer/OrderAct"
import React, { useState, useEffect } from "react";
import { ChefAct, DeliverAct } from "./Manager/UI_Manager";
import { CustomerUI } from "./Customer/UI_Customer";
// src/pages/AuthPage.jsx
import { supabase } from "../Server";
import { useAuth } from "./DB/CustomerDB";
import { useNavigate } from "react-router-dom";

export function AuthPage() {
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
  // if (user) {
  //   return (
  //     <div style={{ padding: 20 }}>
  //       <h2>로그인됨 (고객)</h2>
  //       <p>UID: {user.id}</p>
  //       <button onClick={handleLogout} style={{ marginLeft: 8 }}>
  //         로그아웃
  //       </button>
  //       {message && <p style={{ marginTop: 10 }}>{message}</p>}
  //       <Home></Home>
  //     </div>
  //   );
  // }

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

export function Home() {
  // 1. userType state를 생성하고, 기본값을 'customer'로 설정합니다.
  const { user } = useAuth();
  const [userType, setUserType] = useState('customer');

  // 2. 버튼 클릭 시 userType state를 변경하는 핸들러 함수들입니다.
  const selectCustomer = () => setUserType('customer');
  const selectChef = () => setUserType('chef');
  const selectDeliver = () => setUserType('deliver');

  // 로그아웃 핸들러 (AuthPage에 있던 것을 여기로 이동)
  const handleLogout = async () => {
    await supabase.auth.signOut();
    // 로그아웃 되면 팀원 코드가 감지하여 자동으로 AuthPage로 튕겨낼 것입니다.
  };

  return (
    <div>
      <header style={{ padding: '10px', background: '#f0f0f0', borderBottom: '1px solid #ccc' }}>
        {/* 로그인 정보 및 로그아웃 버튼 영역 추가 */}
        <div style={{ marginBottom: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>
            환영합니다! <strong>{user?.email}</strong> 님 (UID: {user?.id?.slice(0, 5)}...)
          </span>
          <button onClick={handleLogout} style={{ padding: '5px 10px', backgroundColor: '#ff6b6b', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            로그아웃
          </button>
        </div>
        
        <hr style={{margin: '10px 0'}} />

        <p>
          현재 사용자 타입: <strong>{userType}</strong>
        </p>

        {/* 3. 각 버튼에 onClick 이벤트 핸들러를 연결합니다. */}
        <button onClick={selectCustomer} style={userType === 'customer' ? { fontWeight: 'bold' } : {}}>
          customer
        </button>
        <button onClick={selectChef} style={userType === 'chef' ? { fontWeight: 'bold' } : {}}>
          chef
        </button>
        <button onClick={selectDeliver} style={userType === 'deliver' ? { fontWeight: 'bold' } : {}}>
          deliver
        </button>
      </header>

      {/* 4. userType이 'customer'일 때만 MenuOption 컴포넌트가 렌더링됩니다. */}
      {userType === 'customer' && <CustomerUI />}
      {userType === 'chef' && <ChefAct />}
      {userType === 'deliver' && <DeliverAct />}
      {/* 참고: userType에 따라 다른 컴포넌트를 보여줄 수도 있습니다.
        예를 들어, OrderPage를 customer일 때만 보여주려면:
        {userType === 'customer' && <OrderPage />}
      */}

      {/* 주석 처리된 OrderPage는 그대로 둡니다. */}
      {/* <OrderPage></OrderPage> */}
    </div>
  );
}

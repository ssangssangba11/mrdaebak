import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../../Server.js";
import { Navigate } from "react-router-dom";
import { InitialProfileSetup } from "../Customer/UI_Customer.jsx";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  return <AuthContext.Provider value={{ user }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);

export function RequireAuth({ children }) {
  const { user } = useAuth();
  const [isProfileComplete, setIsProfileComplete] = useState(null); // null: 로딩중, false: 미완성, true: 완성

  // 1. 로그인 체크 (user가 없으면 바로 튕겨냄)
  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  // 2. 프로필 DB 체크 (비동기)
  useEffect(() => {
    async function checkProfile() {
      const { data } = await supabase
        .from("Users")
        .select("nickname, credit_card, address")
        .eq("id", user.id)
        .single();

      // 필수 데이터가 다 있으면 true
      if (data && data.nickname && data.credit_card && data.address) {
        setIsProfileComplete(true);
      } else {
        setIsProfileComplete(false);
      }
    }
    
    checkProfile();
  }, [user]);

  // 로딩 중일 때 (깜빡임 방지용 간단 UI)
  if (isProfileComplete === null) {
    return <div>로그인 확인 중...</div>;
  }

  // 3. 프로필이 미완성이면 설정 컴포넌트 강제 노출
  if (isProfileComplete === false) {
    return (
      <InitialProfileSetup 
        session={{ user }} 
        onComplete={() => setIsProfileComplete(true)} // 저장 완료되면 true로 변경 -> children 렌더링됨
      />
    );
  }

  // 4. 모든 관문 통과! 원래 페이지 보여줌
  return children;
}

// ✅ 1. 부모 클래스: DB와의 직접적인 상호작용 담당
// Profile.js (또는 해당 클래스가 있는 파일)
// ProfileLogic.js

export class Profile {
  constructor(supabaseClient) {
    this.supabase = supabaseClient;
  }

  async _updateUserData(userId, updateData) {
    const payload = { 
      id: userId, 
      ...updateData 
    };

    // upsert 사용 (없으면 생성, 있으면 수정)
    const { data, error } = await this.supabase
      .from('Users')
      .upsert(payload) 
      .select();

    if (error) {
      throw new Error(error.message);
    }
    return data;
  }
}

export class ShowProfile extends Profile {
  constructor(supabaseClient) {
    super(supabaseClient);
  }

  isValidCreditCard(cardNumber) {
    const regex = /^[0-9]{16}$/;
    return regex.test(cardNumber);
  }

  // ✅ [수정] email 파라미터 추가
  async saveUserProfile(userId, nickname, address, creditCard, email) {
    // 1. 유효성 검사
    if (!nickname || !address || !creditCard || !email) {
      return { success: false, message: "모든 항목(이메일 포함)을 입력해주세요." };
    }

    if (!this.isValidCreditCard(creditCard)) {
      return { success: false, message: "카드 번호는 숫자 16자리여야 합니다." };
    }

    // 2. DB 업데이트 데이터 구성 (email 추가)
    const updates = {
      nickname: nickname,
      address: address,
      credit_card: creditCard,
      email: email, // ✅ Users 테이블에 email 컬럼이 있어야 함
      updated_at: new Date().toISOString(),
    };

    try {
      await this._updateUserData(userId, updates);
      return { success: true, message: "프로필이 저장되었습니다." };
    } catch (error) {
      console.error("프로필 저장 실패:", error);
      return { success: false, message: `저장 실패: ${error.message}` };
    }
  }
}




// // ✅ 2. 자식 클래스: UI 인터페이스 및 비즈니스 로직 담당 (상속)
// export class ShowProfile extends Profile {
//   constructor(supabaseClient) {
//     super(supabaseClient); // 부모 생성자 호출
//   }

//   /**
//    * 신용카드 번호 유효성 검사 (숫자 16자리)
//    */
//   isValidCreditCard(cardNumber) {
//     const regex = /^[0-9]{16}$/;
//     return regex.test(cardNumber);
//   }

//   /**
//    * 입력값 검증 후 프로필 저장 실행
//    * @param {string} userId 
//    * @param {string} nickname 
//    * @param {string} address 
//    * @param {string} creditCard 
//    */
//   async saveUserProfile(userId, nickname, address, creditCard) {
//     // 1. 유효성 검사
//     if (!nickname || !address || !creditCard) {
//       return { success: false, message: "모든 항목을 입력해주세요." };
//     }

//     if (!this.isValidCreditCard(creditCard)) {
//       return { success: false, message: "카드 번호는 숫자 16자리여야 합니다." };
//     }

//     // 2. DB 업데이트 데이터 구성
//     const updates = {
//       nickname: nickname,
//       address: address,
//       credit_card: creditCard, // DB 컬럼명
//       updated_at: new Date().toISOString(),
//     };

//     // 3. 부모 클래스의 메서드 호출하여 DB 저장
//     try {
//       await this._updateUserData(userId, updates);
//       return { success: true, message: "프로필이 저장되었습니다." };
//     } catch (error) {
//       console.error("프로필 저장 실패:", error);
//       return { success: false, message: `저장 실패: ${error.message}` };
//     }
//   }
// }
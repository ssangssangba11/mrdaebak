import { createClient } from '@supabase/supabase-js';

// .env 파일에서 Supabase URL과 Anon Key를 가져옵니다.
// Vite는 환경 변수를 import.meta.env.VITE_ 로 시작해야 읽을 수 있습니다.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Supabase 클라이언트를 생성하고 export 합니다.
// 다른 파일 (Order.jsx 등)에서 이 'supabase' 변수를 import 해서 사용합니다.
export const supabase = createClient(supabaseUrl, supabaseKey);


// ================== [Coupons START] ==================
// user.id → coupons.user_id 로 매핑

export async function createCouponForUser(userId, discountPercent = 10) {
  const { data, error } = await supabase
    .from("coupons")
    .insert({
      user_id: userId,           // DB 컬럼은 user_id 로 통일
      discount_percent: discountPercent,
    })
    .select()
    .single();

  if (error) {
    console.error("[Coupons] createCouponForUser error:", error);
    return { data: null, error };
  }
  return { data, error: null };
}

export async function getAvailableCoupons(userId) {
  const { data, error } = await supabase
    .from("coupons")
    .select("*")
    .eq("user_id", userId)       // 여기서도 user_id
    .eq("is_used", false)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("[Coupons] getAvailableCoupons error:", error);
    return { data: [], error };
  }
  return { data, error: null };
}

export async function markCouponUsed(couponId) {
  const { data, error } = await supabase
    .from("coupons")
    .update({ is_used: true })
    .eq("id", couponId)          // 쿠폰 자체 PK는 id
    .select()
    .single();

  if (error) {
    console.error("[Coupons] markCouponUsed error:", error);
    return { data: null, error };
  }
  return { data, error: null };
}

// ================== [Coupons END] ==================

import { createClient } from '@supabase/supabase-js';

// .env 파일에서 Supabase URL과 Anon Key를 가져옵니다.
// Vite는 환경 변수를 import.meta.env.VITE_ 로 시작해야 읽을 수 있습니다.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Supabase 클라이언트를 생성하고 export 합니다.
// 다른 파일 (Order.jsx 등)에서 이 'supabase' 변수를 import 해서 사용합니다.
export const supabase = createClient(supabaseUrl, supabaseKey);
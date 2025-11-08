// CustomerUI.jsx (신규 파일)
import { useNavigate } from 'react-router-dom';
import NowOrder from './NowOrder';
import PastOrder from './PastOrder';
// ...

export default function CustomerUI() {
  const navigate = useNavigate();

  return (
    <div>
      <h1>고객님 환영합니다.</h1>
      <nav>
        {/* '/neworder' 경로는 OrderAct를 보여줌 */}
        <button onClick={() => navigate('/new_order')}>새 주문하기</button>
        {/* '/profile' 경로는 Profile을 보여줌 */}
        <button onClick={() => navigate('/#')}>내 프로필</button>
      </nav>

      <hr />

      {/* 대시보드 요소들은 항상 보임 */}
      <section>
        <h2>실시간 주문 현황</h2>
        <NowOrder/>
      </section>
      <section>
        <h2>지난 주문 내역</h2>
        <PastOrder/>
      </section>
    </div>
  );
}
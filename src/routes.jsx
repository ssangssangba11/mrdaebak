// src/routes.jsx
import { Routes, Route } from "react-router-dom";

import AuthPage from "./components/UI_main/AuthPage.jsx";
import OrderPage from "./components/UI_Customer/OrderPage.jsx";
import BuyPage from "./components/UI_Customer/BuyPage.jsx";
import PastOrderPage from "./components/UI_Customer/PastOrderPage.jsx";
import ReviewPage from "./components/UI_Customer/ReviewPage.jsx";
import MyReviewsPage from "./components/UI_Customer/MyReviewsPage.jsx"; // ✅ 추가
import RequireAuth from "./components/RequireAuth";

export default function RoutesComponent() {
  return (
    <Routes>
      {/* ✅ 처음 접속(/) + /auth 둘 다 로그인 화면으로 */}
      <Route path="/" element={<AuthPage />} />
      <Route path="/auth" element={<AuthPage />} />

      {/* ✅ 주문 페이지들: 로그인 필요 */}
      <Route
        path="/order"
        element={
          <RequireAuth>
            <OrderPage />
          </RequireAuth>
        }
      />
      <Route
        path="/buy"
        element={
          <RequireAuth>
            <BuyPage />
          </RequireAuth>
        }
      />

      {/* ✅ 과거 주문 내역: 로그인 후 /past-orders 로 이동 */}
      <Route
        path="/past-orders"
        element={
          <RequireAuth>
            <PastOrderPage />
          </RequireAuth>
        }
      />

      {/* ✅ 리뷰 작성 페이지 */}
      <Route
        path="/review/:orderId"
        element={
          <RequireAuth>
            <ReviewPage />
          </RequireAuth>
        }
      />

      {/* ✅ 내가 쓴 리뷰 목록 페이지 */}
      <Route
        path="/my-reviews"
        element={
          <RequireAuth>
            <MyReviewsPage />
          </RequireAuth>
        }
      />
    </Routes>
  );
}

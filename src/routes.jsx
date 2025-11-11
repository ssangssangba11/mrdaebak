import { Routes, Route } from "react-router-dom";
import AuthPage from "./pages/AuthPage";
import OrderPage from "./pages/OrderPage";
import BuyPage from "./pages/BuyPage";
import PastOrderPage from "./pages/PastOrderPage";
import ReviewPage from "./pages/ReviewPage";
import RequireAuth from "./components/RequireAuth";

export default function RoutesComponent() {
  return (
    <Routes>
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/order" element={<RequireAuth><OrderPage /></RequireAuth>} />
      <Route path="/buy" element={<RequireAuth><BuyPage /></RequireAuth>} />
      <Route path="/" element={<RequireAuth><PastOrderPage /></RequireAuth>} />
      <Route path="/review/:orderId" element={<RequireAuth><ReviewPage /></RequireAuth>} />
    </Routes>
  );
}

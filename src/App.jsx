import { useState } from 'react'
import './App.css'
import { Home } from "./pages/UI_main";
import { ShowOrderAct, ShowSetOption, Order, ReviewPage} from "./pages/Customer/UI_Customer";
//import ChefAct from "./pages/Chef/ChefAct";
//import DeliveryAct from "./pages/Delivery/DeliveryAct";
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { AuthProvider } from './pages/DB/CustomerDB';
import { RequireAuth } from './pages/DB/CustomerDB';
import { AuthPage } from './pages/UI_main';
import { MyReviewsPage } from './pages/Customer/UI_Customer';

function App() {

  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* 2. 로그인 페이지는 누구나 접근 가능 */}
          <Route path="/auth" element={<AuthPage />} />
          <Route element={<RequireAuth><Outlet /></RequireAuth>}>
            <Route path="/" element={<Home />} />
            <Route path="/new_order" element={<ShowOrderAct />} />
            <Route path="/my_review" element={<MyReviewsPage />} />
            <Route path="/purchase" element={<ShowSetOption />} />
            <Route path="/order" element={<Order />} />
            <Route path="/review/:orderId" element={<ReviewPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </Router>
  )
}

export default App

          // <Route path="/review/:orderId" element={<ReviewPage/>}/>
          // <Route path="/" element={<RequireAuth><Home /></RequireAuth>} />
          // <Route path="/new_order" element={<ShowOrderAct />} />
          // <Route path="/my_review" element={<MyReviewsPage />} />
          // <Route path="/purchase" element={<ShowSetOption />} />
          // <Route path="/order" element={<Order />} />
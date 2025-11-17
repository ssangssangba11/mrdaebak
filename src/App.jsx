import { useState } from 'react'
import './App.css'
import Home from "./pages/UI_main";
import { ShowOrderAct, ShowSetOption, Order} from "./pages/Customer/UI_Customer";
//import ChefAct from "./pages/Chef/ChefAct";
//import DeliveryAct from "./pages/Delivery/DeliveryAct";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";



function App() {

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/new_order" element={<ShowOrderAct />} />
        <Route path="/purchase" element={<ShowSetOption />} />
        <Route path="/order" element={<Order />} />
      </Routes>
    </Router>
  )
}

export default App

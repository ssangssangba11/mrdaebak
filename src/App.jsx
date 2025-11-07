import { useState } from 'react'
import './App.css'
import Home from "./pages/Home";
import OrderAct from "./pages/Customer/OrderAct";
import SetOption from "./pages/Customer/SetOption";
import Order from "./pages/DB/Order";
//import ChefAct from "./pages/Chef/ChefAct";
//import DeliveryAct from "./pages/Delivery/DeliveryAct";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";



function App() {

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/new_order" element={<OrderAct />} />
        <Route path="/purchase" element={<SetOption />} />
        <Route path="/order" element={<Order />} />
      </Routes>
    </Router>
  )
}

export default App

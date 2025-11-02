import { useState } from 'react'
import './App.css'
import Home from "./pages/Home";
import ChefTask from "./pages/Chef/ChefTask";
import DeliveryTask from "./pages/Delivery/DeliveryTask";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";



function App() {

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
      </Routes>
    </Router>
  )
}

export default App


import React from "react";
import { BrowserRouter, Routes, Route, Navigate
  
} from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Dashboard from "./pages/Dashboard";
import Footer from "./components/Footer";
import ManageUsers from "./pages/admin/ManageUsers";
import MyTickets from "./pages/user/MyTickets";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">

        <main className="app-main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/admin/users" element={<ManageUsers />} />
            <Route path="/my-tickets" element={<MyTickets />} />
            

            <Route path="/my-tickets" element={<MyTickets />} />
          </Routes>
        </main>

        <Footer />

      </div>
    </BrowserRouter>
  );
}

export default App;

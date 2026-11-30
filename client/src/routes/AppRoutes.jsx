import { Routes, Route } from "react-router-dom";

import Home from "../pages/public/Home";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import CustomerDashboard from "../pages/customer/CustomerDashboard";
import AgentDashboard from "../pages/agent/AgentDashboard";
import Profile from "../pages/customer/Profile";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<CustomerDashboard />} />
      <Route path="/agent/dashboard" element={<AgentDashboard />} />
      <Route path="/dashboard/profile" element={<Profile />} />
    </Routes>
  );
}

export default AppRoutes;

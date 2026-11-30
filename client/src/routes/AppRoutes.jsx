import { Routes, Route } from "react-router-dom";

import Home from "../pages/public/Home";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import CustomerDashboard from "../pages/customer/CustomerDashboard";
import AgentDashboard from "../pages/agent/AgentDashboard";
import Profile from "../pages/customer/Profile";
import BusinessProfile from "../pages/customer/BusinessProfile";
import Applications from "../pages/customer/Applications";
import ApplicationDetails from "../pages/customer/ApplicationDetails";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<CustomerDashboard />} />
      <Route path="/agent/dashboard" element={<AgentDashboard />} />
      <Route path="/dashboard/profile" element={<Profile />} />
      <Route path="/dashboard/business" element={<BusinessProfile />} />
      <Route path="/dashboard/applications" element={<Applications />} />
      <Route path="/dashboard/applications/:id" element={<ApplicationDetails />} />
    </Routes>
  );
}

export default AppRoutes;

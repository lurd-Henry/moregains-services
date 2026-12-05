import { Routes, Route, Navigate } from "react-router-dom";

import Home from "../pages/public/Home";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";

import ProtectedRoute from "./ProtectedRoute";

// Customer pages
import CustomerDashboard from "../pages/customer/CustomerDashboard";
import Profile from "../pages/customer/Profile";
import BusinessProfile from "../pages/customer/BusinessProfile";
import Applications from "../pages/customer/Applications";
import ApplicationDetails from "../pages/customer/ApplicationDetails";
import Loans from "../pages/customer/Loans";
import LoanDetails from "../pages/customer/LoanDetails";
import Repayments from "../pages/customer/Repayments";
import RepaymentDetails from "../pages/customer/RepaymentDetails";
import Notifications from "../pages/customer/Notifications";
import Settings from "../pages/customer/Settings";
import ApplyLoan from "../pages/customer/ApplyLoan";
import Support from "../pages/customer/Support";
import SupportTicket from "../pages/customer/SupportTicket";

// Agent pages
import AgentDashboard from "../pages/agent/AgentDashboard";
import Customers from "../pages/agent/Customers";
import CustomerDetails from "../pages/agent/CustomerDetails";
import Visits from "../pages/agent/Visits";
import NewVisit from "../pages/agent/NewVisit";
import VisitDetails from "../pages/agent/VisitDetails";
import Assessments from "../pages/agent/Assessments";
import NewAssessment from "../pages/agent/NewAssessment";
import AssessmentDetails from "../pages/agent/AssessmentDetails";
import Recommendations from "../pages/agent/Recommendations";
import NewRecommendation from "../pages/agent/NewRecommendation";
import RecommendationDetails from "../pages/agent/RecommendationDetails";
import AgentProfile from "../pages/agent/AgentProfile";
import Reports from "../pages/agent/Reports";
import AgentNotifications from "../pages/agent/Notifications";
import AgentSettings from "../pages/agent/Settings";
import Verifications from "../pages/agent/Verifications";

// Admin pages
import AdminCustomers from "../pages/admin/Customers";
import Agents from "../pages/admin/Agents";
import Districts from "../pages/admin/Districts";
import AdminApplications from "../pages/admin/Applications";
import AdminLoans from "../pages/admin/Loans";
import Disbursements from "../pages/admin/Disbursements";
import AdminRepayments from "../pages/admin/Repayments";
import AdminReports from "../pages/admin/Reports";
import AuditLogs from "../pages/admin/AuditLogs";
import AdminProfile from "../pages/admin/AdminProfile";
import AdminSettings from "../pages/admin/AdminSettings";
import AdminDashboard from "../pages/admin/AdminDashboard";

function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Customer routes */}
      <Route element={<ProtectedRoute allowedRoles={["customer"]} />}>
        <Route path="/dashboard" element={<CustomerDashboard />} />
        <Route path="/dashboard/profile" element={<Profile />} />
        <Route path="/dashboard/business" element={<BusinessProfile />} />

        <Route path="/dashboard/applications" element={<Applications />} />
        <Route
          path="/dashboard/applications/:id"
          element={<ApplicationDetails />}
        />

        <Route path="/dashboard/loans" element={<Loans />} />
        <Route path="/dashboard/loans/:id" element={<LoanDetails />} />

        <Route path="/dashboard/repayments" element={<Repayments />} />
        <Route
          path="/dashboard/repayments/:id"
          element={<RepaymentDetails />}
        />

        <Route
          path="/dashboard/notifications"
          element={<Notifications />}
        />

        <Route path="/dashboard/settings" element={<Settings />} />
        <Route path="/dashboard/apply" element={<ApplyLoan />} />

        <Route path="/dashboard/support" element={<Support />} />
        <Route
          path="/dashboard/support/:id"
          element={<SupportTicket />}
        />
      </Route>

      {/* Agent routes */}
      <Route element={<ProtectedRoute allowedRoles={["agent"]} />}>
        <Route path="/agent/dashboard" element={<AgentDashboard />} />
        <Route path="/agent/customers" element={<Customers />} />
        <Route
          path="/agent/customers/:id"
          element={<CustomerDetails />}
        />

        <Route path="/agent/visits" element={<Visits />} />
        <Route path="/agent/visits/new" element={<NewVisit />} />
        <Route
          path="/agent/visits/:id"
          element={<VisitDetails />}
        />

        <Route path="/agent/assessments" element={<Assessments />} />
        <Route
          path="/agent/assessments/new"
          element={<NewAssessment />}
        />
        <Route
          path="/agent/assessments/:id"
          element={<AssessmentDetails />}
        />

        <Route
          path="/agent/recommendations"
          element={<Recommendations />}
        />
        <Route
          path="/agent/recommendations/new"
          element={<NewRecommendation />}
        />
        <Route
          path="/agent/recommendations/:id"
          element={<RecommendationDetails />}
        />

        <Route path="/agent/profile" element={<AgentProfile />} />
        <Route path="/agent/reports" element={<Reports />} />
        <Route
          path="/agent/notifications"
          element={<AgentNotifications />}
        />
        <Route path="/agent/settings" element={<AgentSettings />} />
        <Route path="/agent/verifications" element={<Verifications />} />
      </Route>

      {/* Admin routes */}
      <Route
        element={
          <ProtectedRoute
            allowedRoles={[
              "operations_admin",
              "finance_admin",
              "super_admin"
            ]}
          />
        }
      >
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/customers" element={<AdminCustomers />} />
        <Route path="/admin/agents" element={<Agents />} />
        <Route path="/admin/districts" element={<Districts />} />
        <Route
          path="/admin/applications"
          element={<AdminApplications />}
        />
        <Route path="/admin/loans" element={<AdminLoans />} />
        <Route
          path="/admin/disbursements"
          element={<Disbursements />}
        />
        <Route
          path="/admin/repayments"
          element={<AdminRepayments />}
        />
        <Route path="/admin/reports" element={<AdminReports />} />
        <Route path="/admin/audit-logs" element={<AuditLogs />} />
        <Route path="/admin/profile" element={<AdminProfile />} />
        <Route path="/admin/settings" element={<AdminSettings />} />
      </Route>

      {/* Unknown routes */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;

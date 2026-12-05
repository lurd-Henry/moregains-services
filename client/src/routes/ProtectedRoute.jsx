import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ allowedRoles = [] }) {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  // Wait while checking the user's authentication status
  if (loading) {
    return (
      <div className="auth-loading">
        <div className="auth-loading-spinner"></div>
        <p>Loading your Moregains account...</p>
      </div>
    );
  }

  // Redirect unauthenticated users to login
  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  // Check whether the user's role is permitted
  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    let redirectPath = "/";

    if (user?.role === "customer") {
      redirectPath = "/dashboard";
    } else if (user?.role === "agent") {
      redirectPath = "/agent/dashboard";
    } else if (
      ["operations_admin", "finance_admin", "super_admin"].includes(user?.role)
    ) {
      redirectPath = "/admin/dashboard";
    }

    return <Navigate to={redirectPath} replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;

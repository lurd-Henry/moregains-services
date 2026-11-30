import { useState } from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  Wallet,
  CreditCard,
  Store,
  Bell,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
  HelpCircle,
  Leaf,
  Users,
  ClipboardCheck,
  MapPin,
  ClipboardList,
  BarChart3,
  ShieldCheck,
} from "lucide-react";

const navigation = {
  customer: [
    { label: "Overview", path: "/dashboard", icon: LayoutDashboard },
    { label: "My Applications", path: "/dashboard/applications", icon: FileText },
    { label: "My Loans", path: "/dashboard/loans", icon: Wallet },
    { label: "Repayments", path: "/dashboard/repayments", icon: CreditCard },
    { label: "Business Profile", path: "/dashboard/business", icon: Store },
    { label: "Notifications", path: "/dashboard/notifications", icon: Bell },
    { label: "Settings", path: "/dashboard/settings", icon: Settings },
  ],

  agent: [
    { label: "Overview", path: "/agent/dashboard", icon: LayoutDashboard },
    { label: "My Customers", path: "/agent/customers", icon: Users },
    { label: "Verifications", path: "/agent/verifications", icon: ShieldCheck },
    { label: "Field Visits", path: "/agent/visits", icon: MapPin },
    { label: "Assessments", path: "/agent/assessments", icon: ClipboardCheck },
    { label: "Recommendations", path: "/agent/recommendations", icon: ClipboardList },
    { label: "Reports", path: "/agent/reports", icon: BarChart3 },
    { label: "Notifications", path: "/agent/notifications", icon: Bell },
    { label: "Settings", path: "/agent/settings", icon: Settings },
  ],
};

function DashboardLayout({
  children,
  activePage = "Overview",
  role = "customer",
  user = {},
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const links = navigation[role] || navigation.customer;

  const roleLabel = {
    customer: "Customer",
    agent: "Field Agent",
    admin: "Administrator",
  };

  const initials = user.initials || "MG";
  const name = user.name || "Moregains User";

  return (
    <div className="mg-dashboard">

      {sidebarOpen && (
        <div
          className="mg-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`mg-sidebar ${sidebarOpen ? "open" : ""}`}>

        <Link to="/" className="mg-dashboard-brand">
          <span className="mg-brand-icon">
            <Leaf size={22} />
          </span>

          <span>
            <strong>moregains</strong>
            <small>Services</small>
          </span>
        </Link>

        <div className="mg-sidebar-section">
          <span className="mg-sidebar-label">WORKSPACE</span>

          <nav className="mg-sidebar-nav">
            {links.map((item) => {
              const Icon = item.icon;
              const active = activePage === item.label;

              return (
                <Link
                  key={item.label}
                  to={item.path}
                  className={`mg-sidebar-link ${active ? "active" : ""}`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <Icon size={19} />
                  <span>{item.label}</span>

                  {item.label === "Notifications" && (
                    <span className="mg-notification-dot" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mg-sidebar-help">
          <div className="mg-help-icon">
            <HelpCircle size={20} />
          </div>

          <strong>Need assistance?</strong>
          <p>Our support team is here to help you.</p>

          <Link to="/contact">Contact support</Link>
        </div>

        <div className="mg-sidebar-bottom">
          <Link to="/" className="mg-sidebar-link">
            <LogOut size={19} />
            <span>Back to website</span>
          </Link>
        </div>

      </aside>

      <main className="mg-dashboard-main">

        <header className="mg-dashboard-header">

          <div className="mg-header-left">
            <button
              className="mg-mobile-menu"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle navigation"
            >
              {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            <div>
              <span className="mg-header-eyebrow">
                {roleLabel[role] || "CUSTOMER"} WORKSPACE
              </span>

              <h2>{activePage}</h2>
            </div>
          </div>

          <div className="mg-header-right">

            <button className="mg-header-icon" aria-label="Notifications">
              <Bell size={20} />
              <span />
            </button>

            <div className="mg-user-profile">
              <div className="mg-user-avatar">{initials}</div>

              <div className="mg-user-details">
                <strong>{name}</strong>
                <small>{roleLabel[role] || "Customer"}</small>
              </div>

              <ChevronDown size={16} />
            </div>

          </div>
        </header>

        <div className="mg-dashboard-content">
          {children}
        </div>

      </main>

    </div>
  );
}

export default DashboardLayout;

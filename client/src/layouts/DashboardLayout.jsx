import { useState } from "react";
import { Link, useLocation } from "react-router-dom";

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
  UserRound,
  Building2,
  Banknote,
  Receipt,
  History,
  UserCog,
  Landmark,
} from "lucide-react";

const navigation = {
  customer: [
    {
      section: "MY ACCOUNT",
      items: [
        { label: "Overview", path: "/dashboard", icon: LayoutDashboard },
        { label: "My Profile", path: "/dashboard/profile", icon: UserRound },
        { label: "Business Profile", path: "/dashboard/business", icon: Store },
      ],
    },
    {
      section: "FINANCIAL",
      items: [
        { label: "My Applications", path: "/dashboard/applications", icon: FileText },
        { label: "My Loans", path: "/dashboard/loans", icon: Wallet },
        { label: "Repayments", path: "/dashboard/repayments", icon: CreditCard },
      ],
    },
    {
      section: "PREFERENCES",
      items: [
        { label: "Notifications", path: "/dashboard/notifications", icon: Bell },
        { label: "Settings", path: "/dashboard/settings", icon: Settings },
        { label: "Support", path: "/dashboard/support", icon: HelpCircle },
      ],
    },
  ],

  agent: [
    {
      section: "WORKSPACE",
      items: [
        { label: "Overview", path: "/agent/dashboard", icon: LayoutDashboard },
        { label: "My Profile", path: "/agent/profile", icon: UserRound },
        { label: "My Customers", path: "/agent/customers", icon: Users },
        { label: "Verifications", path: "/agent/verifications", icon: ShieldCheck },
        { label: "Field Visits", path: "/agent/visits", icon: MapPin },
        { label: "Assessments", path: "/agent/assessments", icon: ClipboardCheck },
        { label: "Recommendations", path: "/agent/recommendations", icon: ClipboardList },
      ],
    },
    {
      section: "MANAGEMENT",
      items: [
        { label: "Reports", path: "/agent/reports", icon: BarChart3 },
        { label: "Notifications", path: "/agent/notifications", icon: Bell },
        { label: "Settings", path: "/agent/settings", icon: Settings },
      ],
    },
  ],

  admin: [
    {
      section: "OVERVIEW",
      items: [
        { label: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
      ],
    },
    {
      section: "MANAGEMENT",
      items: [
        { label: "Customers", path: "/admin/customers", icon: Users },
        { label: "Agents", path: "/admin/agents", icon: UserCog },
        { label: "Districts", path: "/admin/districts", icon: MapPin },
        { label: "Applications", path: "/admin/applications", icon: FileText },
      ],
    },
    {
      section: "FINANCIAL",
      items: [
        { label: "Loans", path: "/admin/loans", icon: Wallet },
        { label: "Disbursements", path: "/admin/disbursements", icon: Banknote },
        { label: "Repayments", path: "/admin/repayments", icon: Receipt },
      ],
    },
    {
      section: "ADMINISTRATION",
      items: [
        { label: "Reports", path: "/admin/reports", icon: BarChart3 },
        { label: "Audit Logs", path: "/admin/audit-logs", icon: History },
        { label: "My Profile", path: "/admin/profile", icon: UserRound },
        { label: "Settings", path: "/admin/settings", icon: Settings },
      ],
    },
  ],
};

const roleLabels = {
  customer: "Customer",
  agent: "Field Agent",
  admin: "Administrator",
};

function DashboardLayout({
  children,
  activePage = "Overview",
  role = "customer",
  user = {},
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const sections = navigation[role] || navigation.customer;

  const initials =
    user.initials ||
    user.name
      ?.split(" ")
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() ||
    "MG";

  const name = user.name || "Moregains User";
  const roleLabel = roleLabels[role] || "Customer";

  const isActive = (path) => {
    if (path === "/dashboard" || path === "/agent/dashboard" || path === "/admin/dashboard") {
      return location.pathname === path;
    }

    return location.pathname === path ||
      location.pathname.startsWith(`${path}/`);
  };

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

        {sections.map((section) => (
          <div className="mg-sidebar-section" key={section.section}>

            <span className="mg-sidebar-label">
              {section.section}
            </span>

            <nav className="mg-sidebar-nav">
              {section.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);

                return (
                  <Link
                    key={item.path}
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
        ))}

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
                {roleLabel.toUpperCase()} WORKSPACE
              </span>

              <h2>{activePage}</h2>
            </div>

          </div>

          <div className="mg-header-right">

            <Link
              to={`/${role === "customer" ? "dashboard" : role}/notifications`}
              className="mg-header-icon"
              aria-label="Notifications"
            >
              <Bell size={20} />
              <span />
            </Link>

            <Link
              to={`/${role === "customer" ? "dashboard" : role}/profile`}
              className="mg-user-profile"
            >
              <div className="mg-user-avatar">
                {initials}
              </div>

              <div className="mg-user-details">
                <strong>{name}</strong>
                <small>{roleLabel}</small>
              </div>

              <ChevronDown size={16} />

            </Link>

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

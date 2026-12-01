import { useMemo } from "react";
import DashboardLayout from "../../layouts/DashboardLayout.jsx";

import { initialAdminLoans } from "../../data/adminLoans";
import { initialAdminAgents } from "../../data/adminAgents";
import { initialAdminDisbursements } from "../../data/adminDisbursements";
import { initialAdminRepayments } from "../../data/adminRepayments";

const readData = (key, fallback = []) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

const currency = (value) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const getAmount = (item, ...keys) => {
  for (const key of keys) {
    const value = Number(item?.[key]);
    if (Number.isFinite(value)) return value;
  }

  return 0;
};

const getDate = (item) =>
  item?.createdAt ||
  item?.submittedAt ||
  item?.date ||
  item?.timestamp ||
  item?.updatedAt ||
  null;

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatShortCurrency = (value) => {
  const amount = Number(value) || 0;

  if (amount >= 1000000) {
    return `₦${(amount / 1000000).toFixed(1)}m`;
  }

  if (amount >= 1000) {
    return `₦${(amount / 1000).toFixed(0)}k`;
  }

  return currency(amount);
};

const getStatus = (item) =>
  String(item?.status || "Pending").toLowerCase();

const isPending = (item) =>
  ["pending", "under review", "awaiting review", "submitted"].includes(
    getStatus(item)
  );

const isActive = (item) =>
  ["active", "disbursed", "ongoing"].includes(getStatus(item));

const getCustomerName = (item) =>
  item?.customerName ||
  item?.customer?.name ||
  item?.applicantName ||
  item?.name ||
  "Unknown Customer";

function AdminDashboard() {
  const customers = readData("moregains_admin_customers", []);
  const applications = readData(
    "moregains_admin_applications",
    readData("moregains_customer_applications", [])
  );

  const loans = readData(
    "moregains_admin_loans",
    initialAdminLoans
  );

  const agents = readData(
    "moregains_admin_agents",
    initialAdminAgents
  );

  const disbursements = readData(
    "moregains_admin_disbursements",
    initialAdminDisbursements
  );

  const repayments = readData(
    "moregains_admin_repayments",
    initialAdminRepayments
  );

  const verifications = readData(
    "moregains_agent_verifications",
    []
  );

  const districts = readData(
    "moregains_admin_districts",
    []
  );

  const pendingApplications = applications.filter(isPending);

  const activeLoans = loans.filter(isActive);

  const activeAgents = agents.filter(
    (agent) => getStatus(agent) === "active"
  );

  const pendingDisbursements = disbursements.filter(isPending);

  const pendingRepayments = repayments.filter(isPending);

  const pendingVerifications = verifications.filter(isPending);

  const totalDisbursed = disbursements
    .filter((item) =>
      ["disbursed", "successful", "completed"].includes(getStatus(item))
    )
    .reduce(
      (total, item) =>
        total + getAmount(
          item,
          "amount",
          "approvedAmount",
          "disbursedAmount"
        ),
      0
    );

  const totalCollected = repayments
    .filter((item) =>
      ["confirmed", "successful", "completed", "paid"].includes(
        getStatus(item)
      )
    )
    .reduce(
      (total, item) =>
        total + getAmount(item, "amount", "paidAmount"),
      0
    );

  const outstandingBalance = loans.reduce(
    (total, loan) =>
      total +
      getAmount(
        loan,
        "outstandingBalance",
        "balance",
        "remainingBalance"
      ),
    0
  );

  const portfolioValue = loans.reduce(
    (total, loan) =>
      total +
      getAmount(
        loan,
        "principal",
        "loanAmount",
        "approvedAmount",
        "amount"
      ),
    0
  );

  const recentApplications = useMemo(
    () =>
      [...applications]
        .sort((a, b) => {
          const dateA = new Date(getDate(a) || 0).getTime();
          const dateB = new Date(getDate(b) || 0).getTime();
          return dateB - dateA;
        })
        .slice(0, 5),
    [applications]
  );

  const districtPerformance = districts.slice(0, 5);

  const activity = [
    ...applications.map((item) => ({
      id: item.id || item.applicationId,
      title: "Loan application submitted",
      description: getCustomerName(item),
      date: getDate(item),
      type: "application",
      status: item.status || "Pending",
    })),

    ...disbursements.map((item) => ({
      id: item.id,
      title: "Disbursement activity",
      description: getCustomerName(item),
      date: getDate(item),
      type: "disbursement",
      status: item.status || "Pending",
    })),

    ...repayments.map((item) => ({
      id: item.id,
      title: "Repayment activity",
      description: getCustomerName(item),
      date: getDate(item),
      type: "repayment",
      status: item.status || "Pending",
    })),
  ]
    .sort(
      (a, b) =>
        new Date(b.date || 0).getTime() -
        new Date(a.date || 0).getTime()
    )
    .slice(0, 7);

  const quickLinks = [
    {
      title: "Customers",
      description: "Manage customer accounts",
      icon: "♙",
      path: "/admin/customers",
    },
    {
      title: "Agents",
      description: "Manage district agents",
      icon: "♧",
      path: "/admin/agents",
    },
    {
      title: "Applications",
      description: "Review loan requests",
      icon: "▤",
      path: "/admin/applications",
    },
    {
      title: "Loans",
      description: "Monitor loan accounts",
      icon: "▣",
      path: "/admin/loans",
    },
    {
      title: "Disbursements",
      description: "Manage loan transfers",
      icon: "↗",
      path: "/admin/disbursements",
    },
    {
      title: "Repayments",
      description: "Review payment records",
      icon: "↙",
      path: "/admin/repayments",
    },
    {
      title: "Reports",
      description: "View business performance",
      icon: "▥",
      path: "/admin/reports",
    },
    {
      title: "Audit Logs",
      description: "Track platform activities",
      icon: "◷",
      path: "/admin/audit-logs",
    },
  ];

  const totalPendingActions =
    pendingApplications.length +
    pendingDisbursements.length +
    pendingRepayments.length +
    pendingVerifications.length;

  return (
    <DashboardLayout role="admin">
      <div className="mg-admin-overview">

        {/* HEADER */}

        <div className="mg-admin-overview-header">
          <div>
            <span className="mg-admin-overview-eyebrow">
              MOREGAINS ADMINISTRATION
            </span>

            <h1>Dashboard Overview</h1>

            <p>
              Your central command centre for monitoring Moregains
              operations and financial performance.
            </p>
          </div>

          <div className="mg-admin-overview-date">
            <span>Today</span>
            <strong>
              {new Date().toLocaleDateString("en-NG", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </strong>
          </div>
        </div>

        {/* WELCOME BANNER */}

        <div className="mg-admin-overview-welcome">
          <div>
            <span>ADMINISTRATIVE OVERVIEW</span>
            <h2>Welcome back, Admin.</h2>
            <p>
              Here's what's happening across your Moregains
              operations today.
            </p>
          </div>

          <div className="mg-admin-overview-welcome-icon">
            MG
          </div>
        </div>

        {/* PENDING ACTIONS */}

        <div className="mg-admin-overview-pending">
          <div>
            <span className="mg-admin-overview-pending-icon">!</span>

            <div>
              <strong>Pending administrative actions</strong>
              <p>
                {totalPendingActions} items currently require attention.
              </p>
            </div>
          </div>

          <a href="/admin/applications">
            Review Activities →
          </a>
        </div>

        {/* BUSINESS STATISTICS */}

        <div className="mg-admin-overview-section-heading">
          <div>
            <h2>Business Overview</h2>
            <p>Key operational figures across the platform.</p>
          </div>
        </div>

        <div className="mg-admin-overview-stats">

          <div className="mg-admin-overview-stat">
            <div className="mg-admin-overview-stat-top">
              <span>Total Customers</span>
              <span className="mg-admin-overview-stat-icon">♙</span>
            </div>

            <strong>{customers.length}</strong>
            <small>Registered customer records</small>
          </div>

          <div className="mg-admin-overview-stat">
            <div className="mg-admin-overview-stat-top">
              <span>Active Agents</span>
              <span className="mg-admin-overview-stat-icon">♧</span>
            </div>

            <strong>{activeAgents.length}</strong>
            <small>Currently active agents</small>
          </div>

          <div className="mg-admin-overview-stat">
            <div className="mg-admin-overview-stat-top">
              <span>Pending Applications</span>
              <span className="mg-admin-overview-stat-icon">▤</span>
            </div>

            <strong>{pendingApplications.length}</strong>
            <small>Awaiting administrative review</small>
          </div>

          <div className="mg-admin-overview-stat">
            <div className="mg-admin-overview-stat-top">
              <span>Active Loans</span>
              <span className="mg-admin-overview-stat-icon">▣</span>
            </div>

            <strong>{activeLoans.length}</strong>
            <small>Currently running loan accounts</small>
          </div>

        </div>

        {/* FINANCIAL OVERVIEW */}

        <div className="mg-admin-overview-section-heading">
          <div>
            <h2>Financial Overview</h2>
            <p>Monitor the current loan portfolio and cash activity.</p>
          </div>
        </div>

        <div className="mg-admin-overview-financial">

          <div className="mg-admin-overview-financial-card primary">
            <span>Total Disbursed</span>
            <strong>{formatShortCurrency(totalDisbursed)}</strong>
            <small>Successfully disbursed funds</small>
          </div>

          <div className="mg-admin-overview-financial-card">
            <span>Repayments Collected</span>
            <strong>{formatShortCurrency(totalCollected)}</strong>
            <small>Confirmed repayments</small>
          </div>

          <div className="mg-admin-overview-financial-card">
            <span>Outstanding Balance</span>
            <strong>{formatShortCurrency(outstandingBalance)}</strong>
            <small>Remaining customer balances</small>
          </div>

          <div className="mg-admin-overview-financial-card">
            <span>Loan Portfolio</span>
            <strong>{formatShortCurrency(portfolioValue)}</strong>
            <small>Total recorded loan principal</small>
          </div>

        </div>

        {/* ACTION QUEUE */}

        <div className="mg-admin-overview-section-heading">
          <div>
            <h2>Action Centre</h2>
            <p>Activities requiring administrative attention.</p>
          </div>
        </div>

        <div className="mg-admin-overview-actions">

          <a href="/admin/applications" className="mg-admin-overview-action">
            <div>
              <span className="mg-admin-overview-action-icon">▤</span>
              <div>
                <strong>Loan Applications</strong>
                <small>Review and make loan decisions</small>
              </div>
            </div>
            <b>{pendingApplications.length}</b>
          </a>

          <a href="/admin/disbursements" className="mg-admin-overview-action">
            <div>
              <span className="mg-admin-overview-action-icon">↗</span>
              <div>
                <strong>Pending Disbursements</strong>
                <small>Process approved loan transfers</small>
              </div>
            </div>
            <b>{pendingDisbursements.length}</b>
          </a>

          <a href="/admin/repayments" className="mg-admin-overview-action">
            <div>
              <span className="mg-admin-overview-action-icon">↙</span>
              <div>
                <strong>Repayment Confirmations</strong>
                <small>Review submitted payment records</small>
              </div>
            </div>
            <b>{pendingRepayments.length}</b>
          </a>

          <a href="/agent/verifications" className="mg-admin-overview-action">
            <div>
              <span className="mg-admin-overview-action-icon">✓</span>
              <div>
                <strong>Pending Verifications</strong>
                <small>Monitor customer verification activity</small>
              </div>
            </div>
            <b>{pendingVerifications.length}</b>
          </a>

        </div>

        {/* RECENT APPLICATIONS */}

        <div className="mg-admin-overview-content-grid">

          <div className="mg-admin-overview-panel">
            <div className="mg-admin-overview-panel-heading">
              <div>
                <h2>Recent Applications</h2>
                <p>Latest customer loan requests.</p>
              </div>

              <a href="/admin/applications">View All →</a>
            </div>

            {recentApplications.length > 0 ? (
              <div className="mg-admin-overview-list">

                {recentApplications.map((application, index) => (
                  <div
                    className="mg-admin-overview-application"
                    key={application.id || application.applicationId || index}
                  >
                    <div className="mg-admin-overview-avatar">
                      {getCustomerName(application)
                        .slice(0, 1)
                        .toUpperCase()}
                    </div>

                    <div className="mg-admin-overview-application-info">
                      <strong>{getCustomerName(application)}</strong>
                      <span>
                        {application.id ||
                          application.applicationId ||
                          "Application"}
                        {" · "}
                        {formatDate(getDate(application))}
                      </span>
                    </div>

                    <div className="mg-admin-overview-application-right">
                      <strong>
                        {currency(
                          getAmount(
                            application,
                            "amount",
                            "requestedAmount",
                            "loanAmount"
                          )
                        )}
                      </strong>

                      <span className={`mg-admin-overview-status ${getStatus(application).replace(/\s+/g, "-")}`}>
                        {application.status || "Pending"}
                      </span>
                    </div>
                  </div>
                ))}

              </div>
            ) : (
              <div className="mg-admin-overview-empty">
                <span>▤</span>
                <strong>No applications yet</strong>
                <p>New loan applications will appear here.</p>
              </div>
            )}
          </div>

          {/* RECENT ACTIVITY */}

          <div className="mg-admin-overview-panel">
            <div className="mg-admin-overview-panel-heading">
              <div>
                <h2>Recent Activity</h2>
                <p>Latest operational events.</p>
              </div>

              <a href="/admin/audit-logs">Audit Logs →</a>
            </div>

            {activity.length > 0 ? (
              <div className="mg-admin-overview-activity">

                {activity.map((item, index) => (
                  <div className="mg-admin-overview-activity-item" key={item.id || index}>
                    <span className={`mg-admin-overview-activity-dot ${item.type}`} />

                    <div>
                      <strong>{item.title}</strong>
                      <p>{item.description}</p>
                      <small>{formatDate(item.date)}</small>
                    </div>
                  </div>
                ))}

              </div>
            ) : (
              <div className="mg-admin-overview-empty">
                <span>◷</span>
                <strong>No recent activity</strong>
                <p>Platform events will appear here.</p>
              </div>
            )}
          </div>

        </div>

        {/* DISTRICT OVERVIEW */}

        <div className="mg-admin-overview-panel mg-admin-overview-district-panel">
          <div className="mg-admin-overview-panel-heading">
            <div>
              <h2>District Overview</h2>
              <p>Monitor your district network.</p>
            </div>

            <a href="/admin/districts">Manage Districts →</a>
          </div>

          {districtPerformance.length > 0 ? (
            <div className="mg-admin-overview-districts">

              {districtPerformance.map((district, index) => (
                <div className="mg-admin-overview-district" key={district.id || district.name || index}>
                  <div>
                    <strong>
                      {district.name || district.districtName || "Unnamed District"}
                    </strong>

                    <span>
                      {district.agentCount ?? district.totalAgents ?? 0} agents
                    </span>
                  </div>

                  <div className="mg-admin-overview-district-count">
                    {district.customerCount ?? district.totalCustomers ?? 0}
                    <small>Customers</small>
                  </div>
                </div>
              ))}

            </div>
          ) : (
            <div className="mg-admin-overview-empty">
              <span>⌖</span>
              <strong>No district records available</strong>
              <p>District performance will appear once district records are available.</p>
            </div>
          )}
        </div>

        {/* QUICK ACCESS */}

        <div className="mg-admin-overview-section-heading">
          <div>
            <h2>Quick Access</h2>
            <p>Jump directly to your management modules.</p>
          </div>
        </div>

        <div className="mg-admin-overview-quick-links">

          {quickLinks.map((link) => (
            <a href={link.path} className="mg-admin-overview-quick-link" key={link.path}>
              <span>{link.icon}</span>

              <div>
                <strong>{link.title}</strong>
                <small>{link.description}</small>
              </div>

              <b>→</b>
            </a>
          ))}

        </div>

        <div className="mg-admin-overview-footer">
          <span>MOREGAINS SERVICES</span>
          <p>Empowering businesses. Building financial opportunities.</p>
        </div>

      </div>
    </DashboardLayout>
  );
}

export default AdminDashboard;

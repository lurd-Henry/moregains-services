import { Link } from "react-router-dom";

import {
  Users,
  ClipboardCheck,
  Clock3,
  CheckCircle2,
  ArrowRight,
  ArrowUpRight,
  MapPin,
  CalendarDays,
  FileText,
  AlertCircle,
  ShieldCheck,
  Store,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";

function AgentDashboard() {
  const stats = [
    {
      label: "Assigned customers",
      value: "48",
      description: "Customers in your district",
      icon: Users,
    },
    {
      label: "Pending verifications",
      value: "12",
      description: "Awaiting your review",
      icon: ShieldCheck,
    },
    {
      label: "Completed assessments",
      value: "31",
      description: "Assessments completed",
      icon: CheckCircle2,
    },
    {
      label: "Pending recommendations",
      value: "5",
      description: "Awaiting submission",
      icon: ClipboardCheck,
    },
  ];

  const customers = [
    {
      name: "Adeola Stores",
      owner: "Adeola Johnson",
      type: "Retail business",
      status: "Pending",
      initials: "AS",
    },
    {
      name: "Blessed Foods",
      owner: "Chinedu Okafor",
      type: "Food business",
      status: "Verified",
      initials: "BF",
    },
    {
      name: "Freshmart Ventures",
      owner: "Tosin Adebayo",
      type: "Mini supermarket",
      status: "Review",
      initials: "FV",
    },
  ];

  const tasks = [
    {
      title: "Verify business location",
      description: "Adeola Stores",
      time: "Today",
      icon: MapPin,
    },
    {
      title: "Review customer documents",
      description: "Freshmart Ventures",
      time: "Today",
      icon: FileText,
    },
    {
      title: "Submit loan recommendation",
      description: "Blessed Foods",
      time: "Tomorrow",
      icon: ClipboardCheck,
    },
  ];

  return (
    <DashboardLayout
      role="agent"
      activePage="Overview"
      user={{
        name: "Henry Lawson",
        initials: "HL",
      }}
    >

      {/* Welcome */}

      <section className="mg-welcome-section">

        <div>
          <span className="mg-welcome-label">
            FIELD OPERATIONS
          </span>

          <h1>
            Welcome back, Henry 👋
          </h1>

          <p>
            Here's what's happening with your assigned customers today.
          </p>
        </div>

        <div className="mg-agent-district">
          <MapPin size={17} />

          <div>
            <small>YOUR ASSIGNED DISTRICT</small>
            <strong>Abule Egba</strong>
          </div>
        </div>

      </section>

      {/* Demo notice */}

      <div className="mg-agent-notice">
        <ShieldCheck size={19} />

        <p>
          <strong>District workspace:</strong> This preview displays
          Abule Egba operations. Customer access will be restricted
          by your assigned district through the backend.
        </p>
      </div>

      {/* Statistics */}

      <section className="mg-stats-grid mg-agent-stats">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <article className="mg-stat-card" key={stat.label}>

              <div className="mg-stat-top">
                <span>{stat.label}</span>

                <div className="mg-stat-icon">
                  <Icon size={20} />
                </div>
              </div>

              <h2>{stat.value}</h2>

              <p>{stat.description}</p>

            </article>
          );
        })}

      </section>

      {/* Main content */}

      <section className="mg-dashboard-grid">

        <div className="mg-dashboard-main-column">

          {/* Customer list */}

          <article className="mg-dashboard-card">

            <div className="mg-card-heading">
              <div>
                <span className="mg-section-eyebrow">
                  CUSTOMER MANAGEMENT
                </span>

                <h3>Recently assigned customers</h3>
              </div>

              <Link
                to="/agent/customers"
                className="mg-text-link"
              >
                View all <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="mg-agent-customer-list">

              {customers.map((customer) => (
                <div
                  className="mg-agent-customer"
                  key={customer.name}
                >

                  <div className="mg-agent-customer-avatar">
                    {customer.initials}
                  </div>

                  <div className="mg-agent-customer-info">
                    <strong>{customer.name}</strong>

                    <small>{customer.owner}</small>

                    <span>{customer.type}</span>
                  </div>

                  <span
                    className={`mg-status-pill ${
                      customer.status === "Verified"
                        ? "success"
                        : customer.status === "Review"
                        ? "review"
                        : "pending"
                    }`}
                  >
                    {customer.status}
                  </span>

                  <Link
                    to="/agent/customers"
                    className="mg-agent-view-link"
                    aria-label={`View ${customer.name}`}
                  >
                    <ArrowRight size={17} />
                  </Link>

                </div>
              ))}

            </div>

          </article>

          {/* Tasks */}

          <article className="mg-dashboard-card">

            <div className="mg-card-heading">
              <div>
                <span className="mg-section-eyebrow">
                  DAILY OPERATIONS
                </span>

                <h3>Your pending tasks</h3>
              </div>

              <Link to="/agent/visits" className="mg-text-link">
                View schedule <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="mg-agent-task-list">

              {tasks.map((task) => {
                const Icon = task.icon;

                return (
                  <div className="mg-agent-task" key={task.title}>

                    <div className="mg-agent-task-icon">
                      <Icon size={19} />
                    </div>

                    <div>
                      <strong>{task.title}</strong>
                      <small>{task.description}</small>
                    </div>

                    <span>{task.time}</span>

                  </div>
                );
              })}

            </div>

          </article>

        </div>

        {/* Right column */}

        <aside className="mg-dashboard-side-column">

          {/* District */}

          <article className="mg-agent-district-card">

            <div className="mg-agent-map-icon">
              <MapPin size={23} />
            </div>

            <span className="mg-section-eyebrow">
              YOUR TERRITORY
            </span>

            <h3>Abule Egba District</h3>

            <p>
              Your field operations are currently assigned to this
              district.
            </p>

            <div className="mg-agent-district-stats">
              <div>
                <strong>48</strong>
                <small>Customers</small>
              </div>

              <div>
                <strong>12</strong>
                <small>Pending</small>
              </div>
            </div>

          </article>

          {/* Performance */}

          <article className="mg-dashboard-card">

            <div className="mg-card-heading">
              <div>
                <span className="mg-section-eyebrow">
                  PERFORMANCE
                </span>

                <h3>Monthly activity</h3>
              </div>
            </div>

            <div className="mg-agent-performance">

              <div>
                <span>Verified customers</span>
                <strong>31</strong>
              </div>

              <div className="mg-performance-track">
                <div style={{ width: "78%" }} />
              </div>

              <div>
                <span>Completed assessments</span>
                <strong>24</strong>
              </div>

              <div className="mg-performance-track">
                <div style={{ width: "60%" }} />
              </div>

              <div>
                <span>Submitted recommendations</span>
                <strong>18</strong>
              </div>

              <div className="mg-performance-track">
                <div style={{ width: "45%" }} />
              </div>

            </div>

          </article>

          {/* Reminder */}

          <article className="mg-dashboard-tip">

            <div className="mg-tip-icon">
              <AlertCircle size={20} />
            </div>

            <div>
              <strong>Verification reminder</strong>

              <p>
                Always confirm business ownership and location
                before submitting an assessment.
              </p>
            </div>

          </article>

        </aside>

      </section>

    </DashboardLayout>
  );
}

export default AgentDashboard;

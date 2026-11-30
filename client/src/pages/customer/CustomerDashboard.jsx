import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ArrowRight,
  Wallet,
  FileText,
  Clock3,
  CheckCircle2,
  AlertCircle,
  CalendarDays,
  Plus,
  Store,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";

function CustomerDashboard() {
  const stats = [
    {
      label: "Total loan received",
      value: "₦0.00",
      description: "Your total disbursements",
      icon: Wallet,
    },
    {
      label: "Outstanding balance",
      value: "₦0.00",
      description: "Your current loan balance",
      icon: TrendingUp,
    },
    {
      label: "Active applications",
      value: "0",
      description: "Applications being reviewed",
      icon: FileText,
    },
  ];

  const activities = [
    {
      title: "Complete your business profile",
      description: "Add your business information to get started.",
      date: "Action required",
      status: "Pending",
    },
    {
      title: "Identity verification",
      description: "Your identity verification has not started.",
      date: "Not started",
      status: "Pending",
    },
  ];

  return (
    <DashboardLayout activePage="Overview">

      <section className="mg-welcome-section">
        <div>
          <span className="mg-welcome-label">YOUR BUSINESS JOURNEY</span>

          <h1>
            Welcome back, Henry <span>👋</span>
          </h1>

          <p>
            Here's an overview of your Moregains account and business financing journey.
          </p>
        </div>

        <Link to="/dashboard/apply" className="mg-primary-button">
          <Plus size={18} />
          Apply for a loan
        </Link>
      </section>

      <section className="mg-stats-grid">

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

      <section className="mg-dashboard-grid">

        <div className="mg-dashboard-main-column">

          <article className="mg-application-card">

            <div className="mg-card-heading">
              <div>
                <span className="mg-section-eyebrow">GET STARTED</span>
                <h3>Your financing journey</h3>
              </div>

              <span className="mg-status-pill pending">
                Not started
              </span>
            </div>

            <p className="mg-application-description">
              Complete your profile and business verification to begin your financing journey with Moregains.
            </p>

            <div className="mg-progress-track">
              <div style={{ width: "20%" }} />
            </div>

            <div className="mg-progress-label">
              <span>Profile setup</span>
              <strong>1 of 5 steps</strong>
            </div>

            <div className="mg-journey-steps">

              <div className="mg-journey-step completed">
                <CheckCircle2 size={19} />
                <div>
                  <strong>Account created</strong>
                  <small>Your account is ready.</small>
                </div>
              </div>

              <div className="mg-journey-step current">
                <Clock3 size={19} />
                <div>
                  <strong>Personal information</strong>
                  <small>Complete your personal details.</small>
                </div>
              </div>

              <div className="mg-journey-step">
                <ShieldCheck size={19} />
                <div>
                  <strong>Identity verification</strong>
                  <small>Verify your identity.</small>
                </div>
              </div>

              <div className="mg-journey-step">
                <Store size={19} />
                <div>
                  <strong>Business verification</strong>
                  <small>Tell us about your business.</small>
                </div>
              </div>

              <div className="mg-journey-step">
                <CheckCircle2 size={19} />
                <div>
                  <strong>Agent assessment</strong>
                  <small>Your assigned agent reviews your application.</small>
                </div>
              </div>

            </div>

            <Link to="/dashboard/profile" className="mg-text-link">
              Continue profile setup
              <ArrowRight size={17} />
            </Link>

          </article>

          <article className="mg-dashboard-card">

            <div className="mg-card-heading">
              <div>
                <span className="mg-section-eyebrow">ACCOUNT ACTIVITY</span>
                <h3>Recent activity</h3>
              </div>

              <Link to="/dashboard/notifications" className="mg-text-link">
                View all <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="mg-activity-list">

              {activities.map((activity) => (
                <div className="mg-activity-item" key={activity.title}>
                  <div className="mg-activity-icon">
                    <AlertCircle size={19} />
                  </div>

                  <div className="mg-activity-info">
                    <strong>{activity.title}</strong>
                    <p>{activity.description}</p>
                    <small>{activity.date}</small>
                  </div>

                  <span className="mg-status-pill pending">
                    {activity.status}
                  </span>
                </div>
              ))}

            </div>

          </article>

        </div>

        <aside className="mg-dashboard-side-column">

          <article className="mg-profile-card">

            <div className="mg-profile-card-icon">
              <ShieldCheck size={25} />
            </div>

            <span className="mg-section-eyebrow">ACCOUNT COMPLETION</span>

            <h3>Let's get your account ready.</h3>

            <p>
              A complete profile helps our team understand your business and assess your application.
            </p>

            <div className="mg-profile-completion">
              <div className="mg-profile-completion-track">
                <div style={{ width: "20%" }} />
              </div>

              <strong>20%</strong>
            </div>

            <Link to="/dashboard/profile" className="mg-secondary-button">
              Complete profile <ArrowRight size={17} />
            </Link>

          </article>

          <article className="mg-dashboard-card mg-quick-actions">

            <div className="mg-card-heading">
              <div>
                <span className="mg-section-eyebrow">QUICK ACCESS</span>
                <h3>Quick actions</h3>
              </div>
            </div>

            <Link to="/dashboard/apply">
              <span><Plus size={18} /></span>
              <div>
                <strong>Start an application</strong>
                <small>Request business financing</small>
              </div>
              <ArrowUpRight size={17} />
            </Link>

            <Link to="/dashboard/business">
              <span><Store size={18} /></span>
              <div>
                <strong>Business profile</strong>
                <small>Manage your business details</small>
              </div>
              <ArrowUpRight size={17} />
            </Link>

            <Link to="/dashboard/repayments">
              <span><CalendarDays size={18} /></span>
              <div>
                <strong>Repayment schedule</strong>
                <small>View upcoming payments</small>
              </div>
              <ArrowUpRight size={17} />
            </Link>

          </article>

          <article className="mg-dashboard-tip">
            <div className="mg-tip-icon">
              <ShieldCheck size={20} />
            </div>

            <div>
              <strong>Your information matters</strong>
              <p>
                Moregains will only use your information for account and application-related purposes.
              </p>
            </div>
          </article>

        </aside>

      </section>

    </DashboardLayout>
  );
}

export default CustomerDashboard;

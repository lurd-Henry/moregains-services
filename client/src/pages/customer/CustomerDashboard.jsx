import { useEffect, useState } from "react";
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
import api from "../../services/api";

function CustomerDashboard() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/api/customer/profile");

        setProfile(response.data.profile);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load your account information. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const firstName = profile?.full_name
    ? profile.full_name.trim().split(/\s+/)[0]
    : "there";

  const completion = Math.min(
    100,
    Math.max(0, Number(profile?.profile_completion) || 0)
  );

  const personalInformationComplete = Boolean(
    profile?.full_name &&
    profile?.email &&
    profile?.phone &&
    profile?.date_of_birth &&
    profile?.gender &&
    profile?.address &&
    profile?.occupation &&
    profile?.district_id
  );

  const businessInformationComplete = Boolean(
    profile?.business_name
  );

  const journeySteps = [
    {
      title: "Account created",
      description: "Your Moregains account is ready.",
      completed: Boolean(profile?.id),
      icon: CheckCircle2,
    },
    {
      title: "Personal information",
      description: personalInformationComplete
        ? "Your personal information is complete."
        : "Complete your personal details.",
      completed: personalInformationComplete,
      icon: Clock3,
      link: "/dashboard/profile",
    },
    {
      title: "Identity verification",
      description:
        profile?.verification_status === "verified"
          ? "Your identity has been verified."
          : "Verify your identity.",
      completed: profile?.verification_status === "verified",
      icon: ShieldCheck,
    },
    {
      title: "Business verification",
      description: businessInformationComplete
        ? "Your business information has been added."
        : "Tell us about your business.",
      completed: businessInformationComplete,
      icon: Store,
      link: "/dashboard/business",
    },
    {
      title: "Agent assessment",
      description: "Your assigned agent reviews your application.",
      completed: false,
      icon: CheckCircle2,
    },
  ];

  const completedSteps = journeySteps.filter(
    (step) => step.completed
  ).length;

  const activities = [];

  if (!personalInformationComplete) {
    activities.push({
      title: "Complete your personal profile",
      description: "Add your personal information to continue.",
      date: "Action required",
      status: "Pending",
    });
  }

  if (profile?.verification_status !== "verified") {
    activities.push({
      title: "Identity verification",
      description: "Your identity verification is not yet complete.",
      date: "Pending verification",
      status: "Pending",
    });
  }

  if (!businessInformationComplete) {
    activities.push({
      title: "Complete your business profile",
      description: "Add your business information to get started.",
      date: "Action required",
      status: "Pending",
    });
  }

  const stats = [
    {
      label: "Total loan received",
      value: "—",
      description: "Loan records will appear here",
      icon: Wallet,
    },
    {
      label: "Outstanding balance",
      value: "—",
      description: "Your current loan balance",
      icon: TrendingUp,
    },
    {
      label: "Active applications",
      value: "—",
      description: "Your applications under review",
      icon: FileText,
    },
  ];

  return (
    <DashboardLayout activePage="Overview">

      <section className="mg-welcome-section">
        <div>
          <span className="mg-welcome-label">
            YOUR BUSINESS JOURNEY
          </span>

          <h1>
            Welcome back, {loading ? "..." : firstName} <span>👋</span>
          </h1>

          <p>
            Here's an overview of your Moregains account and business
            financing journey.
          </p>
        </div>

        <Link to="/dashboard/apply" className="mg-primary-button">
          <Plus size={18} />
          Apply for a loan
        </Link>
      </section>

      {error && (
        <div className="mg-dashboard-error" role="alert">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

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
                <span className="mg-section-eyebrow">
                  GET STARTED
                </span>

                <h3>Your financing journey</h3>
              </div>

              <span className="mg-status-pill pending">
                {loading ? "Loading" : `${completedSteps} of 5 steps`}
              </span>
            </div>

            <p className="mg-application-description">
              Complete your profile and business verification to begin
              your financing journey with Moregains.
            </p>

            <div className="mg-progress-track">
              <div
                style={{
                  width: `${(completedSteps / journeySteps.length) * 100}%`,
                }}
              />
            </div>

            <div className="mg-progress-label">
              <span>Account setup</span>
              <strong>
                {loading
                  ? "Loading..."
                  : `${completedSteps} of ${journeySteps.length} steps`}
              </strong>
            </div>

            <div className="mg-journey-steps">

              {journeySteps.map((step) => {
                const Icon = step.icon;

                return (
                  <div
                    className={`mg-journey-step ${
                      step.completed ? "completed" : ""
                    } ${
                      !step.completed && !personalInformationComplete
                        ? "current"
                        : ""
                    }`}
                    key={step.title}
                  >
                    <Icon size={19} />

                    <div>
                      <strong>{step.title}</strong>
                      <small>{step.description}</small>
                    </div>
                  </div>
                );
              })}

            </div>

            <Link to="/dashboard/profile" className="mg-text-link">
              Continue profile setup
              <ArrowRight size={17} />
            </Link>

          </article>

          <article className="mg-dashboard-card">

            <div className="mg-card-heading">
              <div>
                <span className="mg-section-eyebrow">
                  ACCOUNT ACTIVITY
                </span>

                <h3>Recent activity</h3>
              </div>

              <Link
                to="/dashboard/notifications"
                className="mg-text-link"
              >
                View all <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="mg-activity-list">

              {loading ? (
                <p>Loading account activity...</p>
              ) : activities.length > 0 ? (
                activities.map((activity) => (
                  <div
                    className="mg-activity-item"
                    key={activity.title}
                  >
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
                ))
              ) : (
                <p>
                  Your onboarding information is looking good.
                </p>
              )}

            </div>

          </article>

        </div>

        <aside className="mg-dashboard-side-column">

          <article className="mg-profile-card">

            <div className="mg-profile-card-icon">
              <ShieldCheck size={25} />
            </div>

            <span className="mg-section-eyebrow">
              ACCOUNT COMPLETION
            </span>

            <h3>Let's get your account ready.</h3>

            <p>
              A complete profile helps our team understand your business
              and assess your application.
            </p>

            <div className="mg-profile-completion">
              <div className="mg-profile-completion-track">
                <div
                  style={{
                    width: `${completion}%`,
                  }}
                />
              </div>

              <strong>
                {loading ? "..." : `${completion}%`}
              </strong>
            </div>

            <Link
              to="/dashboard/profile"
              className="mg-secondary-button"
            >
              Complete profile <ArrowRight size={17} />
            </Link>

          </article>

          <article className="mg-dashboard-card mg-quick-actions">

            <div className="mg-card-heading">
              <div>
                <span className="mg-section-eyebrow">
                  QUICK ACCESS
                </span>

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
                Moregains will only use your information for account
                and application-related purposes.
              </p>
            </div>

          </article>

        </aside>

      </section>

    </DashboardLayout>
  );
}

export default CustomerDashboard;

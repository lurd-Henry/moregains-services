import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  FileText,
  Search,
  Clock,
  CheckCircle2,
  XCircle,
  Filter,
  Plus,
  CalendarDays,
  Wallet,
  ChevronRight,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";

function Applications() {
  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          "/api/loan-applications/applications"
        );

        setApplications(response.data.applications || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load your applications. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

  const formatCurrency = (amount) => {
    return `₦${Number(amount || 0).toLocaleString("en-NG")}`;
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-NG", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatStatus = (status) => {
    const statuses = {
      submitted: "Submitted",
      under_review: "Under Review",
      approved: "Approved",
      rejected: "Rejected",
      additional_information: "Additional Information",
      reverification_required: "Re-verification Required",
      pending_disbursement: "Pending Disbursement",
      disbursed: "Disbursed",
    };

    return statuses[status] || status?.replaceAll("_", " ") || "Unknown";
  };

  const statusIcon = (status) => {
    if (status === "approved") {
      return <CheckCircle2 size={14} />;
    }

    if (status === "rejected") {
      return <XCircle size={14} />;
    }

    return <Clock size={14} />;
  };

  const statusClass = (status) => {
    return status || "unknown";
  };

  const matchesFilter = (application) => {
    if (filter === "All") return true;

    if (filter === "In Progress") {
      return [
        "submitted",
        "under_review",
        "additional_information",
        "reverification_required",
      ].includes(application.status);
    }

    return application.status === filter;
  };

  const filteredApplications = useMemo(() => {
    return applications.filter((application) => {
      const matchesSearch =
        (application.application_number || "")
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        (application.purpose || "")
          .toLowerCase()
          .includes(search.toLowerCase());

      return matchesSearch && matchesFilter(application);
    });
  }, [applications, search, filter]);

  const pending = applications.filter((item) =>
    [
      "submitted",
      "under_review",
      "additional_information",
      "reverification_required",
    ].includes(item.status)
  ).length;

  const approved = applications.filter(
    (item) => item.status === "approved"
  ).length;

  const rejected = applications.filter(
    (item) => item.status === "rejected"
  ).length;

  return (
    <DashboardLayout
      role="customer"
      activePage="My Applications"
    >
      <div className="mg-applications-heading">
        <div>
          <span className="mg-page-eyebrow">
            FINANCIAL OVERVIEW
          </span>

          <h1>My Applications</h1>

          <p>
            Track and manage your Moregains loan applications.
          </p>
        </div>

        <Link
          to="/dashboard/apply"
          className="mg-primary-button"
        >
          <Plus size={17} />
          New Application
        </Link>
      </div>

      <div className="mg-application-stats">
        <div className="mg-application-stat">
          <span className="mg-application-stat-icon">
            <FileText size={20} />
          </span>

          <div>
            <small>Total Applications</small>
            <h2>{applications.length}</h2>
          </div>
        </div>

        <div className="mg-application-stat">
          <span className="mg-application-stat-icon pending-icon">
            <Clock size={20} />
          </span>

          <div>
            <small>In Progress</small>
            <h2>{pending}</h2>
          </div>
        </div>

        <div className="mg-application-stat">
          <span className="mg-application-stat-icon approved-icon">
            <CheckCircle2 size={20} />
          </span>

          <div>
            <small>Approved</small>
            <h2>{approved}</h2>
          </div>
        </div>

        <div className="mg-application-stat">
          <span className="mg-application-stat-icon rejected-icon">
            <XCircle size={20} />
          </span>

          <div>
            <small>Rejected</small>
            <h2>{rejected}</h2>
          </div>
        </div>
      </div>

      <section className="mg-applications-card">
        <div className="mg-applications-toolbar">
          <div>
            <h3>Application History</h3>

            <p>
              View all your submitted loan applications.
            </p>
          </div>

          <div className="mg-application-search">
            <Search size={17} />

            <input
              type="search"
              placeholder="Search applications..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />
          </div>
        </div>

        <div className="mg-application-filters">
          <Filter size={16} />

          {[
            "All",
            "In Progress",
            "approved",
            "rejected",
          ].map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={filter === item ? "active" : ""}
            >
              {item === "approved"
                ? "Approved"
                : item === "rejected"
                ? "Rejected"
                : item}
            </button>
          ))}
        </div>

        <div className="mg-application-list">
          {loading ? (
            <div className="mg-application-empty">
              <Clock size={30} />
              <h3>Loading applications...</h3>
              <p>Please wait while we retrieve your records.</p>
            </div>
          ) : error ? (
            <div className="mg-application-empty">
              <XCircle size={35} />
              <h3>Unable to load applications</h3>
              <p>{error}</p>
            </div>
          ) : filteredApplications.length > 0 ? (
            filteredApplications.map((application) => (
              <article
                className="mg-application-item"
                key={application.id}
              >
                <div className="mg-application-item-icon">
                  <FileText size={22} />
                </div>

                <div className="mg-application-item-info">
                  <div className="mg-application-item-title">
                    <h4>
                      {application.purpose || "Loan Application"}
                    </h4>

                    <span
                      className={`mg-application-status ${statusClass(
                        application.status
                      )}`}
                    >
                      {statusIcon(application.status)}
                      {formatStatus(application.status)}
                    </span>
                  </div>

                  <span className="mg-application-reference">
                    {application.application_number}
                  </span>

                  <div className="mg-application-meta">
                    <span>
                      <CalendarDays size={14} />
                      {formatDate(application.created_at)}
                    </span>

                    <span>
                      <Wallet size={14} />
                      {formatCurrency(
                        application.requested_amount
                      )}
                    </span>
                  </div>
                </div>

                <Link
                  to={`/dashboard/applications/${application.id}`}
                  className="mg-application-view"
                  aria-label={`View application ${application.application_number}`}
                >
                  <span>View details</span>
                  <ChevronRight size={19} />
                </Link>
              </article>
            ))
          ) : (
            <div className="mg-application-empty">
              <FileText size={35} />

              <h3>No applications found</h3>

              <p>
                {applications.length === 0
                  ? "You haven't submitted a loan application yet."
                  : "Try changing your search or filter."}
              </p>

              {applications.length === 0 && (
                <Link
                  to="/dashboard/apply"
                  className="mg-primary-button"
                >
                  <Plus size={17} />
                  Apply for a loan
                </Link>
              )}
            </div>
          )}
        </div>
      </section>
    </DashboardLayout>
  );
}

export default Applications;

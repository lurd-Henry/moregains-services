import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  FileText,
  Search,
  ArrowUpRight,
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
import { applications, formatCurrency, formatDate } from "../../data/applications";

function Applications() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const filteredApplications = useMemo(() => {
    return applications.filter((application) => {
      const matchesSearch =
        application.id.toLowerCase().includes(search.toLowerCase()) ||
        application.type.toLowerCase().includes(search.toLowerCase()) ||
        application.purpose.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" || application.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [search, filter]);

  const pending = applications.filter((item) =>
    ["Submitted", "Under Review"].includes(item.status)
  ).length;

  const approved = applications.filter(
    (item) => item.status === "Approved"
  ).length;

  const rejected = applications.filter(
    (item) => item.status === "Rejected"
  ).length;

  const statusIcon = (status) => {
    if (status === "Approved") return <CheckCircle2 size={14} />;
    if (status === "Rejected") return <XCircle size={14} />;
    return <Clock size={14} />;
  };

  const statusClass = (status) =>
    status.toLowerCase().replaceAll(" ", "-");

  return (
    <DashboardLayout
      role="customer"
      activePage="My Applications"
      user={{ name: "Henry Lawson", initials: "HL" }}
    >
      <div className="mg-applications-heading">
        <div>
          <span className="mg-page-eyebrow">FINANCIAL OVERVIEW</span>
          <h1>My Applications</h1>
          <p>Track and manage your Moregains loan applications.</p>
        </div>

        <Link to="/dashboard/apply" className="mg-primary-button">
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
            <p>View all your submitted loan applications.</p>
          </div>

          <div className="mg-application-search">
            <Search size={17} />
            <input
              type="search"
              placeholder="Search applications..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        <div className="mg-application-filters">
          <Filter size={16} />

          {["All", "Submitted", "Under Review", "Approved", "Rejected"].map(
            (item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className={filter === item ? "active" : ""}
              >
                {item}
              </button>
            )
          )}
        </div>

        <div className="mg-application-list">

          {filteredApplications.map((application) => (
            <article className="mg-application-item" key={application.id}>

              <div className="mg-application-item-icon">
                <FileText size={22} />
              </div>

              <div className="mg-application-item-info">
                <div className="mg-application-item-title">
                  <h4>{application.type}</h4>
                  <span className={`mg-application-status ${statusClass(application.status)}`}>
                    {statusIcon(application.status)}
                    {application.status}
                  </span>
                </div>

                <span className="mg-application-reference">
                  {application.id}
                </span>

                <div className="mg-application-meta">
                  <span>
                    <CalendarDays size={14} />
                    {formatDate(application.date)}
                  </span>

                  <span>
                    <Wallet size={14} />
                    {formatCurrency(application.amount)}
                  </span>
                </div>
              </div>

              <Link
                to={`/dashboard/applications/${application.id}`}
                className="mg-application-view"
                aria-label={`View ${application.id}`}
              >
                <span>View details</span>
                <ChevronRight size={19} />
              </Link>

            </article>
          ))}

          {filteredApplications.length === 0 && (
            <div className="mg-application-empty">
              <FileText size={35} />
              <h3>No applications found</h3>
              <p>Try changing your search or filter.</p>
            </div>
          )}

        </div>

      </section>
    </DashboardLayout>
  );
}

export default Applications;

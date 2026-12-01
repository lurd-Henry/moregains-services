import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout.jsx";
import {
  initialFieldVisits,
  formatVisitDate,
} from "../../data/fieldVisits";

const STORAGE_KEY = "moregains_agent_field_visits";

function getStoredVisits() {
  const stored = localStorage.getItem(STORAGE_KEY);

  if (!stored) {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(initialFieldVisits)
    );

    return initialFieldVisits;
  }

  try {
    return JSON.parse(stored);
  } catch {
    return initialFieldVisits;
  }
}

function Visits() {
  const [visits, setVisits] = useState(getStoredVisits);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredVisits = useMemo(() => {
    return visits.filter((visit) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        visit.customerName
          .toLowerCase()
          .includes(searchValue) ||
        visit.customerId
          .toLowerCase()
          .includes(searchValue) ||
        visit.businessName
          .toLowerCase()
          .includes(searchValue) ||
        visit.id.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "All" ||
        visit.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [visits, search, statusFilter]);

  const scheduledCount = visits.filter(
    (visit) => visit.status === "Scheduled"
  ).length;

  const completedCount = visits.filter(
    (visit) => visit.status === "Completed"
  ).length;

  const pendingCount = visits.filter(
    (visit) => visit.status === "Pending"
  ).length;

  const cancelledCount = visits.filter(
    (visit) => visit.status === "Cancelled"
  ).length;

  const handleStatusChange = (id, newStatus) => {
    const updatedVisits = visits.map((visit) =>
      visit.id === id
        ? {
            ...visit,
            status: newStatus,
          }
        : visit
    );

    setVisits(updatedVisits);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updatedVisits)
    );
  };

  return (
    <DashboardLayout
      activePage="Visits"
      role="agent"
      user={{
        name: "Michael Adeyemi",
        role: "District Agent",
      }}
    >
      <div className="mg-agent-page">

        <div className="mg-page-heading">
          <div>
            <span className="mg-eyebrow">
              FIELD OPERATIONS
            </span>

            <h1>Field Visits</h1>

            <p>
              Schedule, track and record customer business visits
              within your assigned district.
            </p>
          </div>

          <Link
            to="/agent/visits/new"
            className="mg-agent-primary-button"
          >
            + Schedule Visit
          </Link>
        </div>

        <div className="mg-agent-stat-grid">

          <div className="mg-agent-stat-card">
            <span className="mg-agent-stat-label">
              Total Visits
            </span>

            <strong>{visits.length}</strong>

            <span className="mg-agent-stat-note">
              Recorded in your workspace
            </span>
          </div>

          <div className="mg-agent-stat-card">
            <span className="mg-agent-stat-label">
              Scheduled
            </span>

            <strong>{scheduledCount}</strong>

            <span className="mg-agent-stat-note">
              Upcoming visits
            </span>
          </div>

          <div className="mg-agent-stat-card">
            <span className="mg-agent-stat-label">
              Completed
            </span>

            <strong>{completedCount}</strong>

            <span className="mg-agent-stat-note">
              Visits completed
            </span>
          </div>

          <div className="mg-agent-stat-card">
            <span className="mg-agent-stat-label">
              Pending
            </span>

            <strong>{pendingCount}</strong>

            <span className="mg-agent-stat-note">
              Require follow-up
            </span>
          </div>

        </div>

        <section className="mg-agent-card">

          <div className="mg-agent-card-header">
            <div>
              <h2>Visit Records</h2>

              <p>
                Field activity for your assigned customers.
              </p>
            </div>

            <span className="mg-agent-count">
              {filteredVisits.length} visits
            </span>
          </div>

          <div className="mg-agent-filters">

            <div className="mg-agent-search">
              <span>⌕</span>

              <input
                type="text"
                placeholder="Search customer, business or visit ID..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
            >
              <option value="All">
                All visit statuses
              </option>

              <option value="Scheduled">
                Scheduled
              </option>

              <option value="Pending">
                Pending
              </option>

              <option value="Completed">
                Completed
              </option>

              <option value="Cancelled">
                Cancelled
              </option>
            </select>

          </div>

          <div className="mg-agent-visit-list">

            {filteredVisits.length === 0 ? (
              <div className="mg-agent-empty">
                <div className="mg-agent-empty-icon">
                  +
                </div>

                <h3>No field visits found</h3>

                <p>
                  Try changing your search or status filter.
                </p>
              </div>
            ) : (
              filteredVisits.map((visit) => (
                <div
                  className="mg-agent-visit-row"
                  key={visit.id}
                >

                  <div className="mg-agent-visit-date">
                    <span>
                      {formatVisitDate(
                        visit.scheduledDate
                      )}
                    </span>

                    <strong>
                      {visit.scheduledTime}
                    </strong>
                  </div>

                  <div className="mg-agent-visit-main">

                    <div className="mg-agent-avatar">
                      {visit.customerName
                        .split(" ")
                        .map((part) => part[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>

                    <div>
                      <h3>{visit.customerName}</h3>

                      <span>
                        {visit.businessName}
                      </span>

                      <small>
                        {visit.id}
                      </small>
                    </div>

                  </div>

                  <div className="mg-agent-visit-location">
                    <span>Location</span>

                    <strong>
                      {visit.location.area}
                    </strong>

                    <small>
                      {visit.location.address}
                    </small>
                  </div>

                  <div className="mg-agent-visit-status">

                    <span
                      className={`mg-agent-visit-status-badge mg-agent-visit-status-${visit.status
                        .toLowerCase()
                        .replace(/\s+/g, "-")}`}
                    >
                      {visit.status}
                    </span>

                    <Link
                      to={`/agent/visits/${visit.id}`}
                      className="mg-agent-view-button"
                    >
                      View visit
                    </Link>

                  </div>

                </div>
              ))
            )}

          </div>

        </section>

      </div>
    </DashboardLayout>
  );
}

export default Visits;

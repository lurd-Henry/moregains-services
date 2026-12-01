import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout.jsx";

import {
  initialVerifications,
  verificationChecks,
  verificationCheckStatuses,
  formatVerificationDate,
} from "../../data/verifications";

const STORAGE_KEY = "moregains_agent_verifications";

function Verifications() {
  const [verifications, setVerifications] = useState([]);
  const [activeFilter, setActiveFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedVerification, setSelectedVerification] = useState(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(null);
  const [savedMessage, setSavedMessage] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      try {
        setVerifications(JSON.parse(saved));
        return;
      } catch {
        // Use initial demo records if saved data is invalid.
      }
    }

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(initialVerifications)
    );

    setVerifications(initialVerifications);
  }, []);

  useEffect(() => {
    if (verifications.length > 0) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(verifications)
      );
    }
  }, [verifications]);

  const stats = useMemo(() => ({
    total: verifications.length,
    pending: verifications.filter(
      (item) => item.status === "Pending"
    ).length,
    inReview: verifications.filter(
      (item) => item.status === "In Review"
    ).length,
    verified: verifications.filter(
      (item) => item.status === "Verified"
    ).length,
    followUp: verifications.filter(
      (item) => item.status === "Needs Follow-up"
    ).length,
  }), [verifications]);

  const filteredVerifications = useMemo(() => {
    const query = search.trim().toLowerCase();

    return verifications.filter((item) => {
      const matchesFilter =
        activeFilter === "All" ||
        item.status === activeFilter;

      const searchable = `
        ${item.id}
        ${item.customerName}
        ${item.customerId}
        ${item.businessName}
        ${item.applicationId}
        ${item.address}
      `.toLowerCase();

      return matchesFilter && searchable.includes(query);
    });
  }, [verifications, activeFilter, search]);

  const openVerification = (item) => {
    setSelectedVerification(item);
    setDraft({ ...item });
    setEditing(false);
  };

  const closeVerification = () => {
    setSelectedVerification(null);
    setDraft(null);
    setEditing(false);
  };

  const updateDraft = (key, value) => {
    setDraft((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const saveVerification = () => {
    if (!draft) return;

    const updated = {
      ...draft,
      visitDate: draft.visitDate || "",
      verifiedAt:
        draft.status === "Verified"
          ? new Date().toISOString().slice(0, 10)
          : "",
    };

    setVerifications((current) =>
      current.map((item) =>
        item.id === updated.id ? updated : item
      )
    );

    setSelectedVerification(updated);
    setDraft(updated);
    setEditing(false);
    setSavedMessage("Verification record updated.");

    setTimeout(() => setSavedMessage(""), 3000);
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "Verified":
        return "verified";
      case "In Review":
        return "review";
      case "Needs Follow-up":
        return "follow-up";
      default:
        return "pending";
    }
  };

  const getProgress = (item) => {
    const completed = verificationChecks.filter(
      (check) => item[check.key] === "Confirmed"
    ).length;

    return Math.round(
      (completed / verificationChecks.length) * 100
    );
  };

  return (
    <DashboardLayout
      activePage="Verifications"
      role="agent"
      user={{ name: "Michael Adeyemi" }}
    >
      <div className="mg-agent-verifications-page">
        <div className="mg-page-heading mg-agent-verification-heading">
          <div>
            <span className="mg-section-eyebrow">
              Field Operations
            </span>

            <h1>Customer Verification</h1>

            <p>
              Review assigned customers and record your field
              verification findings.
            </p>
          </div>

          <Link
            to="/agent/customers"
            className="mg-secondary-button"
          >
            View Customers →
          </Link>
        </div>

        {savedMessage && (
          <div className="mg-agent-verification-success">
            ✓ {savedMessage}
          </div>
        )}

        <div className="mg-agent-verification-stats">
          <div className="mg-agent-verification-stat">
            <span>Total assigned</span>
            <strong>{stats.total}</strong>
            <small>Verification records</small>
          </div>

          <div className="mg-agent-verification-stat">
            <span>Pending</span>
            <strong>{stats.pending}</strong>
            <small>Awaiting review</small>
          </div>

          <div className="mg-agent-verification-stat">
            <span>In review</span>
            <strong>{stats.inReview}</strong>
            <small>Currently being checked</small>
          </div>

          <div className="mg-agent-verification-stat">
            <span>Verified</span>
            <strong>{stats.verified}</strong>
            <small>Field checks completed</small>
          </div>

          <div className="mg-agent-verification-stat">
            <span>Follow-up</span>
            <strong>{stats.followUp}</strong>
            <small>Further action required</small>
          </div>
        </div>

        <div className="mg-agent-verification-toolbar">
          <div className="mg-agent-verification-search">
            <span>⌕</span>

            <input
              type="search"
              placeholder="Search customer, business or reference..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={activeFilter}
            onChange={(event) => setActiveFilter(event.target.value)}
          >
            <option value="All">All verifications</option>
            <option value="Pending">Pending</option>
            <option value="In Review">In Review</option>
            <option value="Verified">Verified</option>
            <option value="Needs Follow-up">Needs Follow-up</option>
          </select>
        </div>

        <div className="mg-agent-verification-list">
          {filteredVerifications.length === 0 ? (
            <div className="mg-agent-verification-empty">
              <span>🔎</span>
              <h2>No verification records found</h2>
              <p>
                Try another search term or change the selected status.
              </p>
            </div>
          ) : (
            filteredVerifications.map((item) => (
              <article
                className="mg-agent-verification-card"
                key={item.id}
              >
                <div className="mg-agent-verification-card-main">
                  <div className="mg-agent-verification-avatar">
                    {item.customerName
                      .split(" ")
                      .map((part) => part[0])
                      .slice(0, 2)
                      .join("")}
                  </div>

                  <div className="mg-agent-verification-customer">
                    <div className="mg-agent-verification-card-top">
                      <h3>{item.customerName}</h3>

                      <span
                        className={`mg-agent-verification-status ${getStatusClass(
                          item.status
                        )}`}
                      >
                        {item.status}
                      </span>
                    </div>

                    <p>{item.businessName}</p>

                    <div className="mg-agent-verification-reference">
                      <span>{item.id}</span>
                      <span>•</span>
                      <span>{item.applicationId}</span>
                    </div>

                    <div className="mg-agent-verification-address">
                      <span>📍</span>
                      {item.address}
                    </div>
                  </div>

                  <div className="mg-agent-verification-progress">
                    <div>
                      <span>Verification progress</span>
                      <strong>{getProgress(item)}%</strong>
                    </div>

                    <div className="mg-agent-verification-progress-track">
                      <span
                        style={{
                          width: `${getProgress(item)}%`,
                        }}
                      />
                    </div>

                    <small>
                      {
                        verificationChecks.filter(
                          (check) =>
                            item[check.key] === "Confirmed"
                        ).length
                      } of {verificationChecks.length} checks confirmed
                    </small>
                  </div>

                  <button
                    type="button"
                    className="mg-primary-button"
                    onClick={() => openVerification(item)}
                  >
                    Review →
                  </button>
                </div>
              </article>
            ))
          )}
        </div>

        <div className="mg-agent-verification-demo">
          <strong>Verification guidelines</strong>
          <p>
            Record only information necessary for the field review.
            Do not enter actual NIN or BVN numbers, passwords,
            biometric information or sensitive identity-document data
            into this prototype.
          </p>
        </div>
      </div>

      {selectedVerification && draft && (
        <div
          className="mg-agent-verification-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeVerification();
            }
          }}
        >
          <section
            className="mg-agent-verification-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mg-verification-modal-title"
          >
            <div className="mg-agent-verification-modal-header">
              <div>
                <span className="mg-section-eyebrow">
                  Verification Record
                </span>

                <h2 id="mg-verification-modal-title">
                  {selectedVerification.customerName}
                </h2>

                <p>{selectedVerification.id}</p>
              </div>

              <button
                type="button"
                onClick={closeVerification}
                aria-label="Close verification"
              >
                ×
              </button>
            </div>

            <div className="mg-agent-verification-modal-body">
              <div className="mg-agent-verification-customer-summary">
                <div>
                  <span>Business</span>
                  <strong>{draft.businessName}</strong>
                </div>

                <div>
                  <span>Customer reference</span>
                  <strong>{draft.customerId}</strong>
                </div>

                <div>
                  <span>Application</span>
                  <strong>{draft.applicationId}</strong>
                </div>

                <div>
                  <span>District</span>
                  <strong>{draft.district}</strong>
                </div>

                <div>
                  <span>Phone</span>
                  <strong>{draft.phone}</strong>
                </div>

                <div>
                  <span>Assigned</span>
                  <strong>
                    {formatVerificationDate(draft.assignedDate)}
                  </strong>
                </div>
              </div>

              <div className="mg-agent-verification-business-address">
                <span>Business address</span>
                <strong>{draft.address}</strong>
              </div>

              <div className="mg-agent-verification-checks">
                <div className="mg-agent-verification-subheading">
                  <h3>Verification checklist</h3>
                  <span>
                    {getProgress(draft)}% completed
                  </span>
                </div>

                {verificationChecks.map((check) => (
                  <div
                    className="mg-agent-verification-check"
                    key={check.key}
                  >
                    <div>
                      <strong>{check.label}</strong>
                      <p>{check.description}</p>
                    </div>

                    <select
                      disabled={!editing}
                      value={draft[check.key]}
                      onChange={(event) =>
                        updateDraft(check.key, event.target.value)
                      }
                    >
                      {verificationCheckStatuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>

              <div className="mg-agent-verification-form-grid">
                <label>
                  Field visit date

                  <input
                    type="date"
                    disabled={!editing}
                    value={draft.visitDate}
                    onChange={(event) =>
                      updateDraft("visitDate", event.target.value)
                    }
                  />
                </label>

                <label>
                  Verification status

                  <select
                    disabled={!editing}
                    value={draft.status}
                    onChange={(event) =>
                      updateDraft("status", event.target.value)
                    }
                  >
                    <option>Pending</option>
                    <option>In Review</option>
                    <option>Verified</option>
                    <option>Needs Follow-up</option>
                  </select>
                </label>
              </div>

              <div className="mg-agent-verification-notes">
                <label>
                  Agent observations

                  <textarea
                    disabled={!editing}
                    rows="4"
                    placeholder="Record your field observations..."
                    value={draft.agentNotes}
                    onChange={(event) =>
                      updateDraft("agentNotes", event.target.value)
                    }
                  />
                </label>

                <label>
                  Follow-up requirements

                  <textarea
                    disabled={!editing}
                    rows="3"
                    placeholder="Record outstanding information or the next required action..."
                    value={draft.followUpNotes}
                    onChange={(event) =>
                      updateDraft("followUpNotes", event.target.value)
                    }
                  />
                </label>
              </div>

              {draft.status === "Verified" && (
                <div className="mg-agent-verification-confirmation">
                  ✓ Field verification marked as completed.
                  This does not represent final identity or loan approval.
                </div>
              )}

              {draft.status === "Needs Follow-up" && (
                <div className="mg-agent-verification-followup">
                  ! Further action is required before this verification
                  can be completed.
                </div>
              )}
            </div>

            <div className="mg-agent-verification-modal-footer">
              {editing ? (
                <>
                  <button
                    type="button"
                    className="mg-secondary-button"
                    onClick={() => {
                      setDraft(selectedVerification);
                      setEditing(false);
                    }}
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    className="mg-primary-button"
                    onClick={saveVerification}
                  >
                    Save verification
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="mg-secondary-button"
                    onClick={closeVerification}
                  >
                    Close
                  </button>

                  <button
                    type="button"
                    className="mg-primary-button"
                    onClick={() => setEditing(true)}
                  >
                    Update verification →
                  </button>
                </>
              )}
            </div>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}

export default Verifications;

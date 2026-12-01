import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout.jsx";

import {
  initialAdminApplications,
  formatApplicationCurrency,
  formatApplicationDate
} from "../../data/adminApplications";

const STORAGE_KEY = "moregains_admin_applications";

const getApplications = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

    if (Array.isArray(saved)) return saved;

    // Import customer submissions where available.
    const customerApplications = JSON.parse(
      localStorage.getItem("moregains_customer_applications") || "[]"
    );

    if (
      Array.isArray(customerApplications) &&
      customerApplications.length
    ) {
      return customerApplications.map((item, index) => ({
        ...item,
        id: item.id || `MG-APP-NEW-${index + 1}`,
        customer: item.customer || item.fullName || item.name || "New Customer",
        district: item.district || "Unassigned",
        amount: Number(item.amount || item.loanAmount || 0),
        duration: Number(item.duration || item.tenure || 0),
        status: item.status || "Pending Review",
        agent: item.agent || "Unassigned",
        assessment: item.assessment || "Pending",
        recommendation: item.recommendation || "Pending",
        decision: item.decision || "",
        decisionNote: item.decisionNote || "",
        submittedAt: item.submittedAt || item.createdAt || new Date().toISOString()
      }));
    }

    return initialAdminApplications;
  } catch {
    return initialAdminApplications;
  }
};

const statusClass = (status) => {
  const value = String(status || "").toLowerCase();

  if (value === "approved") return "approved";
  if (value === "rejected") return "rejected";
  if (value === "under review") return "review";
  if (value === "additional information") return "information";

  return "pending";
};

export default function AdminApplications() {
  const [applications, setApplications] = useState(getApplications);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loanFilter, setLoanFilter] = useState("All");

  const [selectedApplication, setSelectedApplication] = useState(null);

  const [decisionType, setDecisionType] = useState("");
  const [decisionNote, setDecisionNote] = useState("");
  const [approvedAmount, setApprovedAmount] = useState("");

  const [error, setError] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
  }, [applications]);

  const stats = useMemo(() => ({
    total: applications.length,
    pending: applications.filter(
      (item) =>
        item.status === "Pending Review" ||
        item.status === "Under Review"
    ).length,
    approved: applications.filter(
      (item) => item.status === "Approved"
    ).length,
    rejected: applications.filter(
      (item) => item.status === "Rejected"
    ).length,
    information: applications.filter(
      (item) => item.status === "Additional Information"
    ).length
  }), [applications]);

  const filteredApplications = useMemo(() => {
    return applications.filter((item) => {
      const searchValue = [
        item.id,
        item.customer,
        item.email,
        item.phone,
        item.businessName,
        item.district,
        item.agent
      ].join(" ").toLowerCase();

      const matchesSearch = searchValue.includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      const matchesLoan =
        loanFilter === "All" || item.loanType === loanFilter;

      return matchesSearch && matchesStatus && matchesLoan;
    });
  }, [applications, search, statusFilter, loanFilter]);

  const openApplication = (application) => {
    setSelectedApplication(application);
    setDecisionType("");
    setDecisionNote("");
    setApprovedAmount(
      String(application.recommendedAmount || application.amount || "")
    );
    setError("");
  };

  const closeApplication = () => {
    setSelectedApplication(null);
    setDecisionType("");
    setDecisionNote("");
    setError("");
  };

  const saveDecision = (event) => {
    event.preventDefault();
    setError("");

    if (!decisionType) {
      setError("Please select a decision.");
      return;
    }

    if (!decisionNote.trim()) {
      setError("Please provide a decision note.");
      return;
    }

    if (
      decisionType === "Approved" &&
      (!Number(approvedAmount) || Number(approvedAmount) <= 0)
    ) {
      setError("Enter a valid approved loan amount.");
      return;
    }

    if (
      decisionType === "Approved" &&
      Number(approvedAmount) > Number(selectedApplication.amount)
    ) {
      setError("Approved amount cannot exceed the requested amount.");
      return;
    }

    if (
      decisionType === "Approved" &&
      selectedApplication.recommendation !== "Recommended"
    ) {
      setError(
        "This application does not have a positive agent recommendation. Review it before approving."
      );
      return;
    }

    if (
      decisionType === "Approved" &&
      selectedApplication.assessment !== "Positive"
    ) {
      setError(
        "A positive assessment is required before approval in this demo workflow."
      );
      return;
    }

    const updatedApplication = {
      ...selectedApplication,
      status: decisionType,
      decision: decisionType,
      decisionNote: decisionNote.trim(),
      decisionDate: new Date().toISOString().slice(0, 10),
      recommendedAmount:
        decisionType === "Approved"
          ? Number(approvedAmount)
          : selectedApplication.recommendedAmount
    };

    setApplications((previous) =>
      previous.map((item) =>
        item.id === selectedApplication.id
          ? updatedApplication
          : item
      )
    );

    closeApplication();
  };

  const exportApplications = () => {
    const headers = [
      "Application ID",
      "Customer",
      "Business",
      "District",
      "Loan Type",
      "Requested Amount",
      "Duration",
      "Agent",
      "Status",
      "Decision"
    ];

    const rows = filteredApplications.map((item) => [
      item.id,
      item.customer,
      item.businessName,
      item.district,
      item.loanType,
      item.amount,
      item.duration,
      item.agent,
      item.status,
      item.decision
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "moregains-applications.csv";
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <DashboardLayout role="admin">
      <div className="mg-admin-applications">

        <div className="mg-admin-applications-header">
          <div>
            <span className="mg-admin-applications-eyebrow">
              CREDIT OPERATIONS
            </span>

            <h1>Application Management</h1>

            <p>
              Review customer applications and manage lending decisions.
            </p>
          </div>

          <button
            className="mg-admin-applications-export"
            onClick={exportApplications}
          >
            ↓ Export Applications
          </button>
        </div>

        {/* Statistics */}

        <div className="mg-admin-applications-stats">

          <div className="mg-admin-application-stat">
            <span>Total Applications</span>
            <strong>{stats.total}</strong>
            <small>All submitted applications</small>
          </div>

          <div className="mg-admin-application-stat">
            <span>Awaiting Review</span>
            <strong>{stats.pending}</strong>
            <small>Pending admin attention</small>
          </div>

          <div className="mg-admin-application-stat">
            <span>Approved</span>
            <strong>{stats.approved}</strong>
            <small>Approved applications</small>
          </div>

          <div className="mg-admin-application-stat">
            <span>Rejected</span>
            <strong>{stats.rejected}</strong>
            <small>Rejected applications</small>
          </div>

          <div className="mg-admin-application-stat">
            <span>More Information</span>
            <strong>{stats.information}</strong>
            <small>Awaiting customer response</small>
          </div>

        </div>

        {/* Applications table */}

        <div className="mg-admin-applications-panel">

          <div className="mg-admin-applications-panel-heading">
            <div>
              <h2>Loan Applications</h2>
              <p>Review and manage submitted applications.</p>
            </div>

            <span>{filteredApplications.length} results</span>
          </div>

          <div className="mg-admin-applications-toolbar">

            <div className="mg-admin-applications-search">
              <span>⌕</span>

              <input
                type="search"
                placeholder="Search ID, customer, business or district..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Pending Review">Pending Review</option>
              <option value="Under Review">Under Review</option>
              <option value="Additional Information">
                Additional Information
              </option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>

            <select
              value={loanFilter}
              onChange={(event) => setLoanFilter(event.target.value)}
            >
              <option value="All">All Loan Types</option>
              <option value="Business Loan">Business Loan</option>
              <option value="Personal Loan">Personal Loan</option>
              <option value="Emergency Loan">Emergency Loan</option>
            </select>

          </div>

          <div className="mg-admin-applications-table-wrap">
            <table className="mg-admin-applications-table">

              <thead>
                <tr>
                  <th>Application</th>
                  <th>Customer</th>
                  <th>District</th>
                  <th>Requested Amount</th>
                  <th>Agent</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredApplications.map((item) => (
                  <tr key={item.id}>

                    <td>
                      <div className="mg-admin-application-id">
                        <strong>{item.id}</strong>
                        <span>{formatApplicationDate(item.submittedAt)}</span>
                      </div>
                    </td>

                    <td>
                      <div className="mg-admin-application-customer">
                        <strong>{item.customer}</strong>
                        <span>{item.businessName || "Business not specified"}</span>
                      </div>
                    </td>

                    <td>{item.district || "Unassigned"}</td>

                    <td>
                      <strong>
                        {formatApplicationCurrency(item.amount)}
                      </strong>
                    </td>

                    <td>{item.agent || "Unassigned"}</td>

                    <td>
                      <span
                        className={`mg-admin-application-status ${statusClass(item.status)}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td>
                      <button
                        className="mg-admin-application-review"
                        onClick={() => openApplication(item)}
                      >
                        Review
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>

            {filteredApplications.length === 0 && (
              <div className="mg-admin-applications-empty">
                <div>▤</div>
                <h3>No applications found</h3>
                <p>Try adjusting your search or filters.</p>
              </div>
            )}

          </div>

          <div className="mg-admin-applications-footer">
            Showing {filteredApplications.length} of {applications.length} applications
          </div>

        </div>

        {/* Application details and decision modal */}

        {selectedApplication && (
          <div
            className="mg-admin-application-overlay"
            onClick={closeApplication}
          >
            <div
              className="mg-admin-application-modal"
              onClick={(event) => event.stopPropagation()}
            >

              <div className="mg-admin-application-modal-header">
                <div>
                  <span>APPLICATION REVIEW</span>
                  <h2>{selectedApplication.customer}</h2>
                  <p>{selectedApplication.id}</p>
                </div>

                <button onClick={closeApplication}>×</button>
              </div>

              <div className="mg-admin-application-modal-status">
                <span className={`mg-admin-application-status ${statusClass(selectedApplication.status)}`}>
                  {selectedApplication.status}
                </span>

                <span>
                  Submitted {formatApplicationDate(selectedApplication.submittedAt)}
                </span>
              </div>

              <div className="mg-admin-application-sections">

                <section>
                  <h3>Customer Information</h3>

                  <div className="mg-admin-application-detail-grid">
                    <div>
                      <span>Full Name</span>
                      <strong>{selectedApplication.customer}</strong>
                    </div>

                    <div>
                      <span>Customer ID</span>
                      <strong>{selectedApplication.customerId || "—"}</strong>
                    </div>

                    <div>
                      <span>Email</span>
                      <strong>{selectedApplication.email || "—"}</strong>
                    </div>

                    <div>
                      <span>Phone</span>
                      <strong>{selectedApplication.phone || "—"}</strong>
                    </div>
                  </div>
                </section>

                <section>
                  <h3>Business Information</h3>

                  <div className="mg-admin-application-detail-grid">
                    <div>
                      <span>Business Name</span>
                      <strong>{selectedApplication.businessName || "—"}</strong>
                    </div>

                    <div>
                      <span>Business Type</span>
                      <strong>{selectedApplication.businessType || "—"}</strong>
                    </div>

                    <div>
                      <span>District</span>
                      <strong>{selectedApplication.district || "—"}</strong>
                    </div>

                    <div>
                      <span>Assigned Agent</span>
                      <strong>{selectedApplication.agent || "Unassigned"}</strong>
                    </div>
                  </div>
                </section>

                <section>
                  <h3>Loan Request</h3>

                  <div className="mg-admin-application-detail-grid">
                    <div>
                      <span>Loan Type</span>
                      <strong>{selectedApplication.loanType || "—"}</strong>
                    </div>

                    <div>
                      <span>Requested Amount</span>
                      <strong>
                        {formatApplicationCurrency(selectedApplication.amount)}
                      </strong>
                    </div>

                    <div>
                      <span>Duration</span>
                      <strong>{selectedApplication.duration || "—"} months</strong>
                    </div>

                    <div>
                      <span>Purpose</span>
                      <strong>{selectedApplication.purpose || "—"}</strong>
                    </div>
                  </div>
                </section>

                <section>
                  <h3>Financial Information</h3>

                  <div className="mg-admin-application-detail-grid">
                    <div>
                      <span>Monthly Income</span>
                      <strong>
                        {formatApplicationCurrency(selectedApplication.monthlyIncome)}
                      </strong>
                    </div>

                    <div>
                      <span>Monthly Expenses</span>
                      <strong>
                        {formatApplicationCurrency(selectedApplication.monthlyExpenses)}
                      </strong>
                    </div>

                    <div>
                      <span>Existing Debt</span>
                      <strong>
                        {formatApplicationCurrency(selectedApplication.existingDebt)}
                      </strong>
                    </div>
                  </div>
                </section>

                <section>
                  <h3>Agent Assessment & Recommendation</h3>

                  <div className="mg-admin-application-detail-grid">
                    <div>
                      <span>Assessment</span>
                      <strong>{selectedApplication.assessment || "Pending"}</strong>
                    </div>

                    <div>
                      <span>Recommendation</span>
                      <strong>{selectedApplication.recommendation || "Pending"}</strong>
                    </div>

                    <div>
                      <span>Recommended Amount</span>
                      <strong>
                        {formatApplicationCurrency(selectedApplication.recommendedAmount)}
                      </strong>
                    </div>
                  </div>

                  <p className="mg-admin-application-note">
                    Agent assessments shown here are demonstration data.
                    Final lending decisions should be based on verified
                    information and your organisation's approved lending policy.
                  </p>
                </section>

                {selectedApplication.decisionNote && (
                  <section>
                    <h3>Previous Decision Note</h3>
                    <p className="mg-admin-application-previous-note">
                      {selectedApplication.decisionNote}
                    </p>
                  </section>
                )}

              </div>

              {selectedApplication.status !== "Approved" &&
                selectedApplication.status !== "Rejected" && (

                <form
                  className="mg-admin-application-decision"
                  onSubmit={saveDecision}
                >
                  <h3>Admin Decision</h3>

                  <label>
                    Decision

                    <select
                      value={decisionType}
                      onChange={(event) => setDecisionType(event.target.value)}
                    >
                      <option value="">Select decision</option>
                      <option value="Approved">Approve Application</option>
                      <option value="Rejected">Reject Application</option>
                      <option value="Additional Information">
                        Request Additional Information
                      </option>
                      <option value="Under Review">Keep Under Review</option>
                    </select>
                  </label>

                  {decisionType === "Approved" && (
                    <label>
                      Approved Loan Amount (₦)

                      <input
                        type="number"
                        min="1"
                        max={selectedApplication.amount}
                        value={approvedAmount}
                        onChange={(event) => setApprovedAmount(event.target.value)}
                      />
                    </label>
                  )}

                  <label>
                    Decision Notes

                    <textarea
                      value={decisionNote}
                      onChange={(event) => setDecisionNote(event.target.value)}
                      placeholder="Explain the reason for this decision..."
                      rows="3"
                    />
                  </label>

                  {error && (
                    <div className="mg-admin-application-error">
                      {error}
                    </div>
                  )}

                  <div className="mg-admin-application-decision-actions">
                    <button type="button" onClick={closeApplication}>
                      Cancel
                    </button>

                    <button type="submit">
                      Save Decision
                    </button>
                  </div>
                </form>
              )}

              {(selectedApplication.status === "Approved" ||
                selectedApplication.status === "Rejected") && (
                <div className="mg-admin-application-final">
                  <strong>Final decision recorded</strong>
                  <span>
                    {selectedApplication.decisionDate
                      ? formatApplicationDate(selectedApplication.decisionDate)
                      : "Date unavailable"}
                  </span>
                </div>
              )}

            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
}

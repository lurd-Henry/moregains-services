import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout.jsx";
import {
  agentCustomers,
  formatAgentCurrency,
  formatAgentDate,
} from "../../data/agentCustomers";

function CustomerDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const customer = agentCustomers.find(
    (item) => item.id === id
  );

  const [verificationStatus, setVerificationStatus] = useState(
    customer?.verificationStatus || "Pending"
  );

  const [verificationNote, setVerificationNote] = useState("");

  const [showVerificationForm, setShowVerificationForm] =
    useState(false);

  if (!customer) {
    return (
      <DashboardLayout
        activePage="Customers"
        role="agent"
        user={{
          name: "Michael Adeyemi",
          role: "District Agent",
        }}
      >
        <div className="mg-agent-not-found">
          <div className="mg-agent-not-found-icon">?</div>

          <h1>Customer not found</h1>

          <p>
            The customer you're looking for could not be found in
            your assigned customer list.
          </p>

          <Link
            to="/agent/customers"
            className="mg-agent-primary-button"
          >
            Back to Customers
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const handleVerificationSubmit = (event) => {
    event.preventDefault();

    const verificationRecord = {
      customerId: customer.id,
      status: verificationStatus,
      note: verificationNote,
      updatedAt: new Date().toISOString(),
    };

    localStorage.setItem(
      `moregains_agent_verification_${customer.id}`,
      JSON.stringify(verificationRecord)
    );

    setShowVerificationForm(false);

    alert("Verification update saved successfully.");
  };

  const savedVerification = localStorage.getItem(
    `moregains_agent_verification_${customer.id}`
  );

  let verificationNoteDisplay = "";

  if (savedVerification) {
    try {
      verificationNoteDisplay =
        JSON.parse(savedVerification).note || "";
    } catch {
      verificationNoteDisplay = "";
    }
  }

  const statusClass = verificationStatus
    .toLowerCase()
    .replace(/\s+/g, "-");

  return (
    <DashboardLayout
      activePage="Customers"
      role="agent"
      user={{
        name: "Michael Adeyemi",
        role: "District Agent",
      }}
    >
      <div className="mg-agent-page">

        <div className="mg-agent-back-row">
          <Link
            to="/agent/customers"
            className="mg-agent-back-link"
          >
            ← Back to Customers
          </Link>
        </div>

        <div className="mg-agent-detail-header">

          <div className="mg-agent-detail-identity">

            <div className="mg-agent-large-avatar">
              {customer.name
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>

            <div>
              <span className="mg-eyebrow">
                CUSTOMER PROFILE
              </span>

              <h1>{customer.name}</h1>

              <p>
                {customer.id} · {customer.district}
              </p>
            </div>

          </div>

          <div className="mg-agent-detail-actions">
            <button
              type="button"
              className="mg-agent-secondary-button"
              onClick={() => navigate("/agent/customers")}
            >
              Customer List
            </button>

            <button
              type="button"
              className="mg-agent-primary-button"
              onClick={() => setShowVerificationForm(true)}
            >
              Update Verification
            </button>
          </div>

        </div>

        <div className="mg-agent-detail-grid">

          <main>

            <section className="mg-agent-detail-card">

              <div className="mg-agent-section-header">
                <div>
                  <h2>Personal Information</h2>
                  <p>Customer account information.</p>
                </div>
              </div>

              <div className="mg-agent-info-grid">

                <div>
                  <span>Full Name</span>
                  <strong>{customer.name}</strong>
                </div>

                <div>
                  <span>Customer ID</span>
                  <strong>{customer.id}</strong>
                </div>

                <div>
                  <span>Phone Number</span>
                  <strong>{customer.phone}</strong>
                </div>

                <div>
                  <span>Email Address</span>
                  <strong>{customer.email}</strong>
                </div>

                <div>
                  <span>Gender</span>
                  <strong>{customer.gender}</strong>
                </div>

                <div>
                  <span>State</span>
                  <strong>{customer.state}</strong>
                </div>

              </div>

            </section>

            <section className="mg-agent-detail-card">

              <div className="mg-agent-section-header">
                <div>
                  <h2>Business Profile</h2>
                  <p>Information supplied by the customer.</p>
                </div>
              </div>

              <div className="mg-agent-business-highlight">

                <div>
                  <span>Business Name</span>
                  <strong>
                    {customer.business.name}
                  </strong>
                </div>

                <div>
                  <span>Category</span>
                  <strong>
                    {customer.business.category}
                  </strong>
                </div>

              </div>

              <div className="mg-agent-info-grid">

                <div>
                  <span>Business Type</span>
                  <strong>
                    {customer.business.type}
                  </strong>
                </div>

                <div>
                  <span>Years Operating</span>
                  <strong>
                    {customer.business.yearsOperating} years
                  </strong>
                </div>

                <div>
                  <span>Monthly Revenue</span>
                  <strong>
                    {formatAgentCurrency(
                      customer.business.monthlyRevenue
                    )}
                  </strong>
                </div>

                <div>
                  <span>Employees</span>
                  <strong>
                    {customer.business.employees}
                  </strong>
                </div>

                <div className="mg-agent-info-wide">
                  <span>Business Address</span>
                  <strong>
                    {customer.business.address}
                  </strong>
                </div>

              </div>

            </section>

            <section className="mg-agent-detail-card">

              <div className="mg-agent-section-header">
                <div>
                  <h2>Loan Application</h2>
                  <p>Current application assigned to this customer.</p>
                </div>
              </div>

              <div className="mg-agent-loan-summary">

                <div>
                  <span>Application ID</span>
                  <strong>
                    {customer.application.id}
                  </strong>
                </div>

                <div>
                  <span>Loan Product</span>
                  <strong>
                    {customer.application.product}
                  </strong>
                </div>

                <div>
                  <span>Requested Amount</span>
                  <strong>
                    {formatAgentCurrency(
                      customer.application.amount
                    )}
                  </strong>
                </div>

                <div>
                  <span>Application Status</span>
                  <strong>
                    {customer.application.status}
                  </strong>
                </div>

              </div>

            </section>

          </main>

          <aside>

            <section className="mg-agent-detail-card">

              <div className="mg-agent-section-header">
                <div>
                  <h2>Verification</h2>
                  <p>Current verification stage.</p>
                </div>
              </div>

              <div className="mg-agent-verification-status">

                <span
                  className={`mg-agent-status mg-agent-status-${statusClass}`}
                >
                  {verificationStatus}
                </span>

                <p>
                  {verificationStatus === "Verified"
                    ? "Customer verification has been completed."
                    : verificationStatus === "Needs Review"
                    ? "Additional information or checks are required."
                    : verificationStatus === "In Progress"
                    ? "Verification is currently being carried out."
                    : "Verification has not been completed yet."}
                </p>

              </div>

              {verificationNoteDisplay && (
                <div className="mg-agent-verification-note">
                  <span>Latest note</span>

                  <p>
                    {verificationNoteDisplay}
                  </p>
                </div>
              )}

              <button
                type="button"
                className="mg-agent-primary-button mg-agent-full-button"
                onClick={() => setShowVerificationForm(true)}
              >
                {verificationStatus === "Pending"
                  ? "Start Verification"
                  : "Update Verification"}
              </button>

            </section>

            <section className="mg-agent-detail-card">

              <div className="mg-agent-section-header">
                <div>
                  <h2>Application Progress</h2>
                </div>
              </div>

              <div className="mg-agent-progress-list">

                <div className="mg-agent-progress-item completed">
                  <span className="mg-agent-progress-dot">
                    ✓
                  </span>

                  <div>
                    <strong>Application Submitted</strong>
                    <small>
                      {formatAgentDate(customer.registeredAt)}
                    </small>
                  </div>
                </div>

                <div
                  className={`mg-agent-progress-item ${
                    verificationStatus === "Pending"
                      ? ""
                      : "completed"
                  }`}
                >
                  <span className="mg-agent-progress-dot">
                    {verificationStatus === "Pending"
                      ? "2"
                      : "✓"}
                  </span>

                  <div>
                    <strong>Customer Verification</strong>
                    <small>
                      {verificationStatus}
                    </small>
                  </div>
                </div>

                <div
                  className={`mg-agent-progress-item ${
                    customer.assessmentStatus === "Completed"
                      ? "completed"
                      : ""
                  }`}
                >
                  <span className="mg-agent-progress-dot">
                    {customer.assessmentStatus === "Completed"
                      ? "✓"
                      : "3"}
                  </span>

                  <div>
                    <strong>Field Assessment</strong>
                    <small>
                      {customer.assessmentStatus}
                    </small>
                  </div>
                </div>

                <div
                  className={`mg-agent-progress-item ${
                    customer.recommendationStatus !== "Pending"
                      ? "completed"
                      : ""
                  }`}
                >
                  <span className="mg-agent-progress-dot">
                    {customer.recommendationStatus !== "Pending"
                      ? "✓"
                      : "4"}
                  </span>

                  <div>
                    <strong>Agent Recommendation</strong>
                    <small>
                      {customer.recommendationStatus}
                    </small>
                  </div>
                </div>

              </div>

            </section>

          </aside>

        </div>

      </div>

      {showVerificationForm && (
        <div className="mg-agent-modal-backdrop">

          <div className="mg-agent-modal">

            <div className="mg-agent-modal-header">

              <div>
                <span className="mg-eyebrow">
                  CUSTOMER VERIFICATION
                </span>

                <h2>
                  Update verification
                </h2>
              </div>

              <button
                type="button"
                className="mg-agent-modal-close"
                onClick={() => setShowVerificationForm(false)}
              >
                ×
              </button>

            </div>

            <form onSubmit={handleVerificationSubmit}>

              <div className="mg-agent-form-group">

                <label htmlFor="verificationStatus">
                  Verification status
                </label>

                <select
                  id="verificationStatus"
                  value={verificationStatus}
                  onChange={(event) =>
                    setVerificationStatus(event.target.value)
                  }
                >
                  <option value="Pending">
                    Pending
                  </option>

                  <option value="In Progress">
                    In Progress
                  </option>

                  <option value="Verified">
                    Verified
                  </option>

                  <option value="Needs Review">
                    Needs Review
                  </option>
                </select>

              </div>

              <div className="mg-agent-form-group">

                <label htmlFor="verificationNote">
                  Verification note
                </label>

                <textarea
                  id="verificationNote"
                  rows="5"
                  placeholder="Record relevant verification observations..."
                  value={verificationNote}
                  onChange={(event) =>
                    setVerificationNote(event.target.value)
                  }
                />

              </div>

              <div className="mg-agent-demo-notice">
                <strong>Portfolio demo</strong>

                <p>
                  This verification record is stored locally for
                  demonstration purposes. Real verification will be
                  handled securely by the backend.
                </p>
              </div>

              <div className="mg-agent-modal-actions">

                <button
                  type="button"
                  className="mg-agent-secondary-button"
                  onClick={() =>
                    setShowVerificationForm(false)
                  }
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="mg-agent-primary-button"
                >
                  Save Verification
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </DashboardLayout>
  );
}

export default CustomerDetails;

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout.jsx";
import {
  initialFieldVisits,
  formatVisitDate,
} from "../../data/fieldVisits";

const STORAGE_KEY = "moregains_agent_field_visits";

function getVisits() {
  const stored = localStorage.getItem(STORAGE_KEY);

  if (!stored) {
    return initialFieldVisits;
  }

  try {
    return JSON.parse(stored);
  } catch {
    return initialFieldVisits;
  }
}

function VisitDetails() {
  const { id } = useParams();

  const [visits, setVisits] = useState(getVisits);

  const [businessObserved, setBusinessObserved] =
    useState("");

  const [customerAvailable, setCustomerAvailable] =
    useState("");

  const [notes, setNotes] = useState("");

  const [outcome, setOutcome] = useState("");

  const visit = visits.find(
    (item) => item.id === id
  );

  useEffect(() => {
    if (visit) {
      setBusinessObserved(
        visit.businessObserved || ""
      );

      setNotes(visit.notes || "");

      setOutcome(visit.outcome || "");

      setCustomerAvailable(
        visit.customerAvailable === true
          ? "Yes"
          : visit.customerAvailable === false
          ? "No"
          : ""
      );
    }
  }, [visit]);

  if (!visit) {
    return (
      <DashboardLayout
        activePage="Visits"
        role="agent"
        user={{
          name: "Michael Adeyemi",
          role: "District Agent",
        }}
      >
        <div className="mg-agent-not-found">
          <div className="mg-agent-not-found-icon">
            ?
          </div>

          <h1>Visit not found</h1>

          <p>
            This field visit could not be found.
          </p>

          <Link
            to="/agent/visits"
            className="mg-agent-primary-button"
          >
            Back to Field Visits
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const saveVisit = () => {
    const updatedVisits = visits.map((item) => {
      if (item.id !== id) {
        return item;
      }

      return {
        ...item,
        status:
          outcome === "Cancelled"
            ? "Cancelled"
            : outcome
            ? "Completed"
            : item.status,

        customerAvailable:
          customerAvailable === "Yes"
            ? true
            : customerAvailable === "No"
            ? false
            : null,

        businessObserved,

        notes,

        outcome,
      };
    });

    setVisits(updatedVisits);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updatedVisits)
    );

    alert("Field visit updated successfully.");
  };

  const statusClass = visit.status
    .toLowerCase()
    .replace(/\s+/g, "-");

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

        <div className="mg-agent-back-row">
          <Link
            to="/agent/visits"
            className="mg-agent-back-link"
          >
            ← Back to Field Visits
          </Link>
        </div>

        <div className="mg-agent-detail-header">

          <div className="mg-agent-detail-identity">

            <div className="mg-agent-large-avatar">
              {visit.customerName
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>

            <div>
              <span className="mg-eyebrow">
                FIELD VISIT
              </span>

              <h1>{visit.customerName}</h1>

              <p>
                {visit.id} · {visit.businessName}
              </p>
            </div>

          </div>

          <span
            className={`mg-agent-visit-status-badge mg-agent-visit-status-${statusClass}`}
          >
            {visit.status}
          </span>

        </div>

        <div className="mg-agent-detail-grid">

          <main>

            <section className="mg-agent-detail-card">

              <div className="mg-agent-section-header">
                <div>
                  <h2>Visit Information</h2>

                  <p>
                    Details about the scheduled field visit.
                  </p>
                </div>
              </div>

              <div className="mg-agent-info-grid">

                <div>
                  <span>Customer</span>

                  <strong>
                    {visit.customerName}
                  </strong>
                </div>

                <div>
                  <span>Business</span>

                  <strong>
                    {visit.businessName}
                  </strong>
                </div>

                <div>
                  <span>Date</span>

                  <strong>
                    {formatVisitDate(
                      visit.scheduledDate
                    )}
                  </strong>
                </div>

                <div>
                  <span>Time</span>

                  <strong>
                    {visit.scheduledTime}
                  </strong>
                </div>

                <div>
                  <span>District</span>

                  <strong>
                    {visit.district}
                  </strong>
                </div>

                <div>
                  <span>Purpose</span>

                  <strong>
                    {visit.purpose}
                  </strong>
                </div>

                <div className="mg-agent-info-wide">
                  <span>Visit Address</span>

                  <strong>
                    {visit.location.address}
                  </strong>
                </div>

              </div>

            </section>

            <section className="mg-agent-detail-card">

              <div className="mg-agent-section-header">
                <div>
                  <h2>Visit Report</h2>

                  <p>
                    Record your observations from the visit.
                  </p>
                </div>
              </div>

              <div className="mg-agent-form-group">

                <label htmlFor="customerAvailable">
                  Was the customer available?
                </label>

                <select
                  id="customerAvailable"
                  value={customerAvailable}
                  onChange={(event) =>
                    setCustomerAvailable(
                      event.target.value
                    )
                  }
                >
                  <option value="">
                    Select an option
                  </option>

                  <option value="Yes">
                    Yes
                  </option>

                  <option value="No">
                    No
                  </option>
                </select>

              </div>

              <div className="mg-agent-form-group">

                <label htmlFor="businessObserved">
                  Business observation
                </label>

                <textarea
                  id="businessObserved"
                  rows="5"
                  value={businessObserved}
                  onChange={(event) =>
                    setBusinessObserved(
                      event.target.value
                    )
                  }
                  placeholder="Describe what you observed at the business location..."
                />

              </div>

              <div className="mg-agent-form-group">

                <label htmlFor="outcome">
                  Visit outcome
                </label>

                <select
                  id="outcome"
                  value={outcome}
                  onChange={(event) =>
                    setOutcome(event.target.value)
                  }
                >
                  <option value="">
                    Select outcome
                  </option>

                  <option value="Verified">
                    Verified
                  </option>

                  <option value="Needs Review">
                    Needs Review
                  </option>

                  <option value="Unable to Verify">
                    Unable to Verify
                  </option>

                  <option value="Cancelled">
                    Cancelled
                  </option>
                </select>

              </div>

              <div className="mg-agent-form-group">

                <label htmlFor="notes">
                  Agent notes
                </label>

                <textarea
                  id="notes"
                  rows="6"
                  value={notes}
                  onChange={(event) =>
                    setNotes(event.target.value)
                  }
                  placeholder="Record additional findings, concerns or follow-up requirements..."
                />

              </div>

              <div className="mg-agent-demo-notice">
                <strong>Verification reminder</strong>

                <p>
                  Only record information that is relevant to
                  the customer's application and business
                  assessment. Do not enter real NIN, BVN,
                  biometric or other highly sensitive identity
                  information into this portfolio demo.
                </p>
              </div>

              <button
                type="button"
                className="mg-agent-primary-button"
                onClick={saveVisit}
              >
                Save Visit Report
              </button>

            </section>

          </main>

          <aside>

            <section className="mg-agent-detail-card">

              <div className="mg-agent-section-header">
                <div>
                  <h2>Visit Checklist</h2>

                  <p>
                    Complete the important field checks.
                  </p>
                </div>
              </div>

              <div className="mg-agent-checklist">

                <div
                  className={
                    customerAvailable
                      ? "mg-agent-check-item completed"
                      : "mg-agent-check-item"
                  }
                >
                  <span>
                    {customerAvailable
                      ? "✓"
                      : "1"}
                  </span>

                  <div>
                    <strong>
                      Customer availability
                    </strong>

                    <small>
                      Confirm the customer was present.
                    </small>
                  </div>
                </div>

                <div
                  className={
                    businessObserved
                      ? "mg-agent-check-item completed"
                      : "mg-agent-check-item"
                  }
                >
                  <span>
                    {businessObserved
                      ? "✓"
                      : "2"}
                  </span>

                  <div>
                    <strong>
                      Business observation
                    </strong>

                    <small>
                      Record what was observed.
                    </small>
                  </div>
                </div>

                <div
                  className={
                    outcome
                      ? "mg-agent-check-item completed"
                      : "mg-agent-check-item"
                  }
                >
                  <span>
                    {outcome ? "✓" : "3"}
                  </span>

                  <div>
                    <strong>
                      Visit outcome
                    </strong>

                    <small>
                      Determine the visit result.
                    </small>
                  </div>
                </div>

                <div
                  className={
                    notes
                      ? "mg-agent-check-item completed"
                      : "mg-agent-check-item"
                  }
                >
                  <span>
                    {notes ? "✓" : "4"}
                  </span>

                  <div>
                    <strong>
                      Agent notes
                    </strong>

                    <small>
                      Add relevant follow-up information.
                    </small>
                  </div>
                </div>

              </div>

            </section>

            <section className="mg-agent-detail-card">

              <div className="mg-agent-section-header">
                <div>
                  <h2>Customer</h2>
                </div>
              </div>

              <Link
                to={`/agent/customers/${visit.customerId}`}
                className="mg-agent-customer-link"
              >
                View customer profile →
              </Link>

            </section>

          </aside>

        </div>

      </div>
    </DashboardLayout>
  );
}

export default VisitDetails;

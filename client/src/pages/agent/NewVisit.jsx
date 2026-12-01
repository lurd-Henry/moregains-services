import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout.jsx";
import { agentCustomers } from "../../data/agentCustomers";
import { initialFieldVisits } from "../../data/fieldVisits";

const STORAGE_KEY = "moregains_agent_field_visits";

function NewVisit() {
  const navigate = useNavigate();

  const [customerId, setCustomerId] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [purpose, setPurpose] = useState(
    "Business verification and loan assessment"
  );
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  const selectedCustomer = useMemo(
    () =>
      agentCustomers.find(
        (customer) => customer.id === customerId
      ),
    [customerId]
  );

  const handleCustomerChange = (event) => {
    const selectedId = event.target.value;

    setCustomerId(selectedId);

    const customer = agentCustomers.find(
      (item) => item.id === selectedId
    );

    if (customer) {
      setAddress(customer.business.address);
    } else {
      setAddress("");
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!customerId || !scheduledDate || !scheduledTime) {
      alert(
        "Please select a customer, date and time."
      );

      return;
    }

    const stored = localStorage.getItem(STORAGE_KEY);

    let existingVisits = initialFieldVisits;

    if (stored) {
      try {
        existingVisits = JSON.parse(stored);
      } catch {
        existingVisits = initialFieldVisits;
      }
    }

    const newVisit = {
      id: `VIS-2026-${String(
        existingVisits.length + 125
      ).padStart(5, "0")}`,

      customerId,

      customerName: selectedCustomer.name,

      businessName:
        selectedCustomer.business.name,

      district:
        selectedCustomer.district,

      scheduledDate,

      scheduledTime,

      status: "Scheduled",

      purpose,

      location: {
        address,
        area: selectedCustomer.district,
      },

      customerAvailable: null,

      businessObserved: "",

      notes,

      outcome: "",

      createdAt:
        new Date().toISOString().split("T")[0],
    };

    const updatedVisits = [
      newVisit,
      ...existingVisits,
    ];

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updatedVisits)
    );

    alert("Field visit scheduled successfully.");

    navigate(`/agent/visits/${newVisit.id}`);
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

        <div className="mg-agent-back-row">
          <Link
            to="/agent/visits"
            className="mg-agent-back-link"
          >
            ← Back to Field Visits
          </Link>
        </div>

        <div className="mg-page-heading">
          <div>
            <span className="mg-eyebrow">
              FIELD OPERATIONS
            </span>

            <h1>Schedule Field Visit</h1>

            <p>
              Create a visit for a customer within your assigned
              district.
            </p>
          </div>
        </div>

        <div className="mg-agent-form-card">

          <form onSubmit={handleSubmit}>

            <div className="mg-agent-form-section">

              <div className="mg-agent-form-section-heading">
                <h2>Customer</h2>

                <p>
                  Select the customer you are visiting.
                </p>
              </div>

              <div className="mg-agent-form-group">

                <label htmlFor="customer">
                  Customer
                </label>

                <select
                  id="customer"
                  value={customerId}
                  onChange={handleCustomerChange}
                  required
                >
                  <option value="">
                    Select a customer
                  </option>

                  {agentCustomers.map((customer) => (
                    <option
                      key={customer.id}
                      value={customer.id}
                    >
                      {customer.name} —{" "}
                      {customer.business.name}
                    </option>
                  ))}
                </select>

              </div>

              {selectedCustomer && (
                <div className="mg-agent-selected-customer">

                  <div className="mg-agent-avatar">
                    {selectedCustomer.name
                      .split(" ")
                      .map((part) => part[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>

                  <div>
                    <strong>
                      {selectedCustomer.name}
                    </strong>

                    <span>
                      {selectedCustomer.business.name}
                    </span>

                    <small>
                      {selectedCustomer.district}
                    </small>
                  </div>

                </div>
              )}

            </div>

            <div className="mg-agent-form-section">

              <div className="mg-agent-form-section-heading">
                <h2>Visit Schedule</h2>

                <p>
                  Choose when the field visit should take place.
                </p>
              </div>

              <div className="mg-agent-two-column">

                <div className="mg-agent-form-group">
                  <label htmlFor="scheduledDate">
                    Visit date
                  </label>

                  <input
                    id="scheduledDate"
                    type="date"
                    value={scheduledDate}
                    onChange={(event) =>
                      setScheduledDate(
                        event.target.value
                      )
                    }
                    required
                  />
                </div>

                <div className="mg-agent-form-group">
                  <label htmlFor="scheduledTime">
                    Visit time
                  </label>

                  <input
                    id="scheduledTime"
                    type="time"
                    value={scheduledTime}
                    onChange={(event) =>
                      setScheduledTime(
                        event.target.value
                      )
                    }
                    required
                  />
                </div>

              </div>

            </div>

            <div className="mg-agent-form-section">

              <div className="mg-agent-form-section-heading">
                <h2>Visit Details</h2>

                <p>
                  Add the purpose and location for the visit.
                </p>
              </div>

              <div className="mg-agent-form-group">

                <label htmlFor="purpose">
                  Visit purpose
                </label>

                <select
                  id="purpose"
                  value={purpose}
                  onChange={(event) =>
                    setPurpose(event.target.value)
                  }
                >
                  <option value="Business verification and loan assessment">
                    Business verification and loan assessment
                  </option>

                  <option value="Business verification">
                    Business verification
                  </option>

                  <option value="Follow-up visit">
                    Follow-up visit
                  </option>

                  <option value="Document verification">
                    Document verification
                  </option>
                </select>

              </div>

              <div className="mg-agent-form-group">

                <label htmlFor="address">
                  Visit address
                </label>

                <textarea
                  id="address"
                  rows="3"
                  value={address}
                  onChange={(event) =>
                    setAddress(event.target.value)
                  }
                  placeholder="Enter the business location"
                  required
                />

              </div>

              <div className="mg-agent-form-group">

                <label htmlFor="notes">
                  Internal notes
                </label>

                <textarea
                  id="notes"
                  rows="4"
                  value={notes}
                  onChange={(event) =>
                    setNotes(event.target.value)
                  }
                  placeholder="Add any preparation notes for this visit..."
                />

              </div>

            </div>

            <div className="mg-agent-demo-notice">
              <strong>Portfolio demo</strong>

              <p>
                Visit records are currently stored in the
                browser for demonstration. The production version
                will store visits in the secured Moregains backend.
              </p>
            </div>

            <div className="mg-agent-form-actions">

              <Link
                to="/agent/visits"
                className="mg-agent-secondary-button"
              >
                Cancel
              </Link>

              <button
                type="submit"
                className="mg-agent-primary-button"
              >
                Schedule Visit
              </button>

            </div>

          </form>

        </div>

      </div>
    </DashboardLayout>
  );
}

export default NewVisit;

import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout.jsx";
import { agentCustomers } from "../../data/agentCustomers";
import {
  assessmentCriteria,
  initialAssessments,
  calculateAssessmentScore,
  getAssessmentRisk,
  formatAssessmentCurrency,
} from "../../data/assessments";

const STORAGE_KEY = "moregains_agent_assessments";

function NewAssessment() {
  const navigate = useNavigate();

  const [customerId, setCustomerId] = useState("");

  const [scores, setScores] = useState({
    businessStability: 3,
    revenueConsistency: 3,
    repaymentCapacity: 3,
    businessExperience: 3,
    customerReliability: 3,
  });

  const [monthlyRevenue, setMonthlyRevenue] =
    useState("");

  const [monthlyExpenses, setMonthlyExpenses] =
    useState("");

  const [existingObligations, setExistingObligations] =
    useState("");

  const [strengths, setStrengths] =
    useState("");

  const [concerns, setConcerns] =
    useState("");

  const [notes, setNotes] =
    useState("");

  const selectedCustomer = useMemo(
    () =>
      agentCustomers.find(
        (customer) =>
          customer.id === customerId
      ),
    [customerId]
  );

  const score = calculateAssessmentScore(
    scores
  );

  const riskLevel = getAssessmentRisk(score);

  const estimatedDisposableIncome =
    Number(monthlyRevenue || 0) -
    Number(monthlyExpenses || 0) -
    Number(existingObligations || 0);

  const updateScore = (key, value) => {
    setScores((previous) => ({
      ...previous,
      [key]: Number(value),
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!selectedCustomer) {
      alert("Please select a customer.");

      return;
    }

    const stored = localStorage.getItem(
      STORAGE_KEY
    );

    let existingAssessments =
      initialAssessments;

    if (stored) {
      try {
        existingAssessments =
          JSON.parse(stored);
      } catch {
        existingAssessments =
          initialAssessments;
      }
    }

    const newAssessment = {
      id: `ASM-2026-${String(
        existingAssessments.length + 77
      ).padStart(5, "0")}`,

      customerId,

      customerName:
        selectedCustomer.name,

      applicationId:
        selectedCustomer.application.id,

      visitId: "",

      ...scores,

      monthlyRevenue:
        Number(monthlyRevenue || 0),

      monthlyExpenses:
        Number(monthlyExpenses || 0),

      existingObligations:
        Number(existingObligations || 0),

      requestedAmount:
        selectedCustomer.application.amount,

      riskLevel,

      score,

      status: "Completed",

      strengths,

      concerns,

      notes,

      assessedAt:
        new Date().toISOString().split("T")[0],
    };

    const updatedAssessments = [
      newAssessment,
      ...existingAssessments,
    ];

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updatedAssessments)
    );

    alert("Credit assessment saved successfully.");

    navigate(
      `/agent/assessments/${newAssessment.id}`
    );
  };

  return (
    <DashboardLayout
      activePage="Assessments"
      role="agent"
      user={{
        name: "Michael Adeyemi",
        role: "District Agent",
      }}
    >
      <div className="mg-agent-page">

        <div className="mg-agent-back-row">
          <Link
            to="/agent/assessments"
            className="mg-agent-back-link"
          >
            ← Back to Assessments
          </Link>
        </div>

        <div className="mg-page-heading">
          <div>
            <span className="mg-eyebrow">
              CREDIT REVIEW
            </span>

            <h1>New Credit Assessment</h1>

            <p>
              Review the customer's financial position and
              document your assessment.
            </p>
          </div>
        </div>

        <div className="mg-agent-form-card">

          <form onSubmit={handleSubmit}>

            <div className="mg-agent-form-section">

              <div className="mg-agent-form-section-heading">
                <h2>Customer</h2>

                <p>
                  Select the customer being assessed.
                </p>
              </div>

              <div className="mg-agent-form-group">

                <label htmlFor="assessmentCustomer">
                  Customer
                </label>

                <select
                  id="assessmentCustomer"
                  value={customerId}
                  onChange={(event) =>
                    setCustomerId(
                      event.target.value
                    )
                  }
                  required
                >
                  <option value="">
                    Select a customer
                  </option>

                  {agentCustomers.map(
                    (customer) => (
                      <option
                        key={customer.id}
                        value={customer.id}
                      >
                        {customer.name} —{" "}
                        {
                          customer.business
                            .name
                        }
                      </option>
                    )
                  )}
                </select>

              </div>

              {selectedCustomer && (
                <div className="mg-agent-selected-customer">

                  <div className="mg-agent-avatar">
                    {selectedCustomer.name
                      .split(" ")
                      .map(
                        (part) => part[0]
                      )
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>

                  <div>

                    <strong>
                      {selectedCustomer.name}
                    </strong>

                    <span>
                      {
                        selectedCustomer
                          .business.name
                      }
                    </span>

                    <small>
                      Requested:{" "}
                      {formatAssessmentCurrency(
                        selectedCustomer
                          .application
                          .amount
                      )}
                    </small>

                  </div>

                </div>
              )}

            </div>

            <div className="mg-agent-form-section">

              <div className="mg-agent-form-section-heading">

                <h2>
                  Financial Information
                </h2>

                <p>
                  Use the information available from the
                  customer's application and field assessment.
                </p>

              </div>

              <div className="mg-agent-two-column">

                <div className="mg-agent-form-group">

                  <label htmlFor="monthlyRevenue">
                    Monthly revenue
                  </label>

                  <input
                    id="monthlyRevenue"
                    type="number"
                    min="0"
                    placeholder="e.g. 850000"
                    value={monthlyRevenue}
                    onChange={(event) =>
                      setMonthlyRevenue(
                        event.target.value
                      )
                    }
                  />

                </div>

                <div className="mg-agent-form-group">

                  <label htmlFor="monthlyExpenses">
                    Monthly business expenses
                  </label>

                  <input
                    id="monthlyExpenses"
                    type="number"
                    min="0"
                    placeholder="e.g. 500000"
                    value={monthlyExpenses}
                    onChange={(event) =>
                      setMonthlyExpenses(
                        event.target.value
                      )
                    }
                  />

                </div>

                <div className="mg-agent-form-group">

                  <label htmlFor="existingObligations">
                    Existing monthly obligations
                  </label>

                  <input
                    id="existingObligations"
                    type="number"
                    min="0"
                    placeholder="e.g. 50000"
                    value={existingObligations}
                    onChange={(event) =>
                      setExistingObligations(
                        event.target.value
                      )
                    }
                  />

                </div>

                <div className="mg-agent-financial-preview">

                  <span>
                    Estimated disposable income
                  </span>

                  <strong>
                    {formatAssessmentCurrency(
                      estimatedDisposableIncome
                    )}
                  </strong>

                </div>

              </div>

            </div>

            <div className="mg-agent-form-section">

              <div className="mg-agent-form-section-heading">

                <h2>
                  Assessment Criteria
                </h2>

                <p>
                  Rate each area from 1 to 5 based on available
                  information.
                </p>

              </div>

              <div className="mg-agent-assessment-criteria">

                {assessmentCriteria.map(
                  (criterion) => (
                    <div
                      className="mg-agent-criterion"
                      key={criterion.key}
                    >

                      <div>
                        <strong>
                          {criterion.label}
                        </strong>

                        <small>
                          {criterion.description}
                        </small>
                      </div>

                      <select
                        value={
                          scores[
                            criterion.key
                          ]
                        }
                        onChange={(event) =>
                          updateScore(
                            criterion.key,
                            event.target.value
                          )
                        }
                      >
                        <option value="1">
                          1 — Very weak
                        </option>

                        <option value="2">
                          2 — Weak
                        </option>

                        <option value="3">
                          3 — Fair
                        </option>

                        <option value="4">
                          4 — Good
                        </option>

                        <option value="5">
                          5 — Strong
                        </option>
                      </select>

                    </div>
                  )
                )}

              </div>

            </div>

            <div className="mg-agent-assessment-score-preview">

              <div>
                <span>
                  Assessment Score
                </span>

                <strong>
                  {score}/25
                </strong>
              </div>

              <div>
                <span>
                  Demo Risk Level
                </span>

                <strong
                  className={`mg-agent-risk mg-agent-risk-${riskLevel.toLowerCase()}`}
                >
                  {riskLevel}
                </strong>
              </div>

            </div>

            <div className="mg-agent-form-section">

              <div className="mg-agent-form-section-heading">

                <h2>
                  Agent Findings
                </h2>

                <p>
                  Document your professional observations.
                </p>

              </div>

              <div className="mg-agent-form-group">

                <label htmlFor="strengths">
                  Business strengths
                </label>

                <textarea
                  id="strengths"
                  rows="4"
                  placeholder="What positive factors support this application?"
                  value={strengths}
                  onChange={(event) =>
                    setStrengths(
                      event.target.value
                    )
                  }
                />

              </div>

              <div className="mg-agent-form-group">

                <label htmlFor="concerns">
                  Risk concerns
                </label>

                <textarea
                  id="concerns"
                  rows="4"
                  placeholder="What concerns or risks should reviewers consider?"
                  value={concerns}
                  onChange={(event) =>
                    setConcerns(
                      event.target.value
                    )
                  }
                />

              </div>

              <div className="mg-agent-form-group">

                <label htmlFor="assessmentNotes">
                  Assessment notes
                </label>

                <textarea
                  id="assessmentNotes"
                  rows="5"
                  placeholder="Summarize your assessment..."
                  value={notes}
                  onChange={(event) =>
                    setNotes(
                      event.target.value
                    )
                  }
                />

              </div>

            </div>

            <div className="mg-agent-demo-notice">

              <strong>
                Portfolio demo
              </strong>

              <p>
                This scoring model is for demonstrating the
                application's workflow. It is not a real
                underwriting model and must not be used to make
                real lending decisions.
              </p>

            </div>

            <div className="mg-agent-form-actions">

              <Link
                to="/agent/assessments"
                className="mg-agent-secondary-button"
              >
                Cancel
              </Link>

              <button
                type="submit"
                className="mg-agent-primary-button"
              >
                Save Assessment
              </button>

            </div>

          </form>

        </div>

      </div>
    </DashboardLayout>
  );
}

export default NewAssessment;

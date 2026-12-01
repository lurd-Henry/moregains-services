import { Link, useParams } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout.jsx";
import {
  initialAssessments,
  formatAssessmentCurrency,
} from "../../data/assessments";

const STORAGE_KEY = "moregains_agent_assessments";

function getAssessments() {
  const stored = localStorage.getItem(
    STORAGE_KEY
  );

  if (!stored) {
    return initialAssessments;
  }

  try {
    return JSON.parse(stored);
  } catch {
    return initialAssessments;
  }
}

function AssessmentDetails() {
  const { id } = useParams();

  const assessments = getAssessments();

  const assessment = assessments.find(
    (item) => item.id === id
  );

  if (!assessment) {
    return (
      <DashboardLayout
        activePage="Assessments"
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

          <h1>
            Assessment not found
          </h1>

          <p>
            The assessment record could not be found.
          </p>

          <Link
            to="/agent/assessments"
            className="mg-agent-primary-button"
          >
            Back to Assessments
          </Link>

        </div>
      </DashboardLayout>
    );
  }

  const riskClass =
    assessment.riskLevel.toLowerCase();

  const criteria = [
    {
      label: "Business Stability",
      value:
        assessment.businessStability,
    },
    {
      label: "Revenue Consistency",
      value:
        assessment.revenueConsistency,
    },
    {
      label: "Repayment Capacity",
      value:
        assessment.repaymentCapacity,
    },
    {
      label: "Business Experience",
      value:
        assessment.businessExperience,
    },
    {
      label: "Customer Reliability",
      value:
        assessment.customerReliability,
    },
  ];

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

        <div className="mg-agent-detail-header">

          <div className="mg-agent-detail-identity">

            <div className="mg-agent-large-avatar">
              {assessment.customerName
                .split(" ")
                .map(
                  (part) => part[0]
                )
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>

            <div>

              <span className="mg-eyebrow">
                CREDIT ASSESSMENT
              </span>

              <h1>
                {assessment.customerName}
              </h1>

              <p>
                {assessment.id} ·{" "}
                {assessment.applicationId}
              </p>

            </div>

          </div>

          <div className="mg-agent-assessment-header-score">

            <span
              className={`mg-agent-risk mg-agent-risk-${riskClass}`}
            >
              {assessment.riskLevel} Risk
            </span>

            <strong>
              {assessment.score}/25
            </strong>

          </div>

        </div>

        <div className="mg-agent-detail-grid">

          <main>

            <section className="mg-agent-detail-card">

              <div className="mg-agent-section-header">

                <div>
                  <h2>
                    Financial Overview
                  </h2>

                  <p>
                    Financial figures recorded during assessment.
                  </p>
                </div>

              </div>

              <div className="mg-agent-financial-grid">

                <div>
                  <span>
                    Monthly Revenue
                  </span>

                  <strong>
                    {formatAssessmentCurrency(
                      assessment.monthlyRevenue
                    )}
                  </strong>
                </div>

                <div>
                  <span>
                    Monthly Expenses
                  </span>

                  <strong>
                    {formatAssessmentCurrency(
                      assessment.monthlyExpenses
                    )}
                  </strong>
                </div>

                <div>
                  <span>
                    Existing Obligations
                  </span>

                  <strong>
                    {formatAssessmentCurrency(
                      assessment.existingObligations
                    )}
                  </strong>
                </div>

                <div>
                  <span>
                    Requested Loan
                  </span>

                  <strong>
                    {formatAssessmentCurrency(
                      assessment.requestedAmount
                    )}
                  </strong>
                </div>

              </div>

            </section>

            <section className="mg-agent-detail-card">

              <div className="mg-agent-section-header">

                <div>
                  <h2>
                    Assessment Criteria
                  </h2>

                  <p>
                    Agent ratings across the assessment categories.
                  </p>
                </div>

              </div>

              <div className="mg-agent-score-list">

                {criteria.map(
                  (criterion) => (
                    <div
                      className="mg-agent-score-row"
                      key={criterion.label}
                    >

                      <div>
                        <strong>
                          {criterion.label}
                        </strong>
                      </div>

                      <div className="mg-agent-score-bar">

                        <div
                          className="mg-agent-score-fill"
                          style={{
                            width: `${
                              (criterion.value /
                                5) *
                              100
                            }%`,
                          }}
                        />

                      </div>

                      <strong>
                        {criterion.value}/5
                      </strong>

                    </div>
                  )
                )}

              </div>

            </section>

            <section className="mg-agent-detail-card">

              <div className="mg-agent-section-header">

                <div>
                  <h2>
                    Agent Findings
                  </h2>

                  <p>
                    Written observations from the assessment.
                  </p>
                </div>

              </div>

              <div className="mg-agent-finding-block">

                <span>
                  Business Strengths
                </span>

                <p>
                  {assessment.strengths ||
                    "No strengths recorded."}
                </p>

              </div>

              <div className="mg-agent-finding-block">

                <span>
                  Risk Concerns
                </span>

                <p>
                  {assessment.concerns ||
                    "No concerns recorded."}
                </p>

              </div>

              <div className="mg-agent-finding-block">

                <span>
                  Assessment Notes
                </span>

                <p>
                  {assessment.notes ||
                    "No additional notes recorded."}
                </p>

              </div>

            </section>

          </main>

          <aside>

            <section className="mg-agent-detail-card">

              <div className="mg-agent-section-header">

                <div>
                  <h2>
                    Assessment Summary
                  </h2>
                </div>

              </div>

              <div className="mg-agent-assessment-summary">

                <div>
                  <span>
                    Score
                  </span>

                  <strong>
                    {assessment.score}/25
                  </strong>
                </div>

                <div>
                  <span>
                    Risk Level
                  </span>

                  <strong
                    className={`mg-agent-risk mg-agent-risk-${riskClass}`}
                  >
                    {assessment.riskLevel}
                  </strong>
                </div>

                <div>
                  <span>
                    Status
                  </span>

                  <strong>
                    {assessment.status}
                  </strong>
                </div>

                <div>
                  <span>
                    Assessed
                  </span>

                  <strong>
                    {assessment.assessedAt}
                  </strong>
                </div>

              </div>

            </section>

            <section className="mg-agent-detail-card">

              <div className="mg-agent-section-header">

                <div>
                  <h2>
                    Related Records
                  </h2>
                </div>

              </div>

              <div className="mg-agent-related-links">

                <Link
                  to={`/agent/customers/${assessment.customerId}`}
                >
                  View Customer Profile →
                </Link>

                {assessment.visitId && (
                  <Link
                    to={`/agent/visits/${assessment.visitId}`}
                  >
                    View Field Visit →
                  </Link>
                )}

              </div>

            </section>

          </aside>

        </div>

      </div>
    </DashboardLayout>
  );
}

export default AssessmentDetails;

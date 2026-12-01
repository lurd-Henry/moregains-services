import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout.jsx";
import {
  initialAssessments,
  formatAssessmentCurrency,
} from "../../data/assessments";

const STORAGE_KEY = "moregains_agent_assessments";

function getStoredAssessments() {
  const stored = localStorage.getItem(STORAGE_KEY);

  if (!stored) {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(initialAssessments)
    );

    return initialAssessments;
  }

  try {
    return JSON.parse(stored);
  } catch {
    return initialAssessments;
  }
}

function Assessments() {
  const [assessments] = useState(
    getStoredAssessments
  );

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");

  const filteredAssessments = useMemo(() => {
    return assessments.filter((assessment) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        assessment.customerName
          .toLowerCase()
          .includes(searchValue) ||
        assessment.customerId
          .toLowerCase()
          .includes(searchValue) ||
        assessment.applicationId
          .toLowerCase()
          .includes(searchValue) ||
        assessment.id
          .toLowerCase()
          .includes(searchValue);

      const matchesStatus =
        status === "All" ||
        assessment.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [assessments, search, status]);

  const completedCount = assessments.filter(
    (item) => item.status === "Completed"
  ).length;

  const pendingCount = assessments.filter(
    (item) => item.status === "Draft"
  ).length;

  const lowRiskCount = assessments.filter(
    (item) => item.riskLevel === "Low"
  ).length;

  const mediumRiskCount = assessments.filter(
    (item) => item.riskLevel === "Medium"
  ).length;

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

        <div className="mg-page-heading">
          <div>
            <span className="mg-eyebrow">
              CREDIT REVIEW
            </span>

            <h1>Credit Assessments</h1>

            <p>
              Review customer financial information and document
              your assessment before making a recommendation.
            </p>
          </div>

          <Link
            to="/agent/assessments/new"
            className="mg-agent-primary-button"
          >
            + New Assessment
          </Link>
        </div>

        <div className="mg-agent-stat-grid">

          <div className="mg-agent-stat-card">
            <span className="mg-agent-stat-label">
              Total Assessments
            </span>

            <strong>
              {assessments.length}
            </strong>

            <span className="mg-agent-stat-note">
              Assessment records
            </span>
          </div>

          <div className="mg-agent-stat-card">
            <span className="mg-agent-stat-label">
              Completed
            </span>

            <strong>
              {completedCount}
            </strong>

            <span className="mg-agent-stat-note">
              Ready for recommendation
            </span>
          </div>

          <div className="mg-agent-stat-card">
            <span className="mg-agent-stat-label">
              Low Risk
            </span>

            <strong>
              {lowRiskCount}
            </strong>

            <span className="mg-agent-stat-note">
              Based on demo assessment
            </span>
          </div>

          <div className="mg-agent-stat-card">
            <span className="mg-agent-stat-label">
              Medium Risk
            </span>

            <strong>
              {mediumRiskCount}
            </strong>

            <span className="mg-agent-stat-note">
              Require closer review
            </span>
          </div>

        </div>

        <section className="mg-agent-card">

          <div className="mg-agent-card-header">

            <div>
              <h2>Assessment Records</h2>

              <p>
                Credit assessments for customers assigned to you.
              </p>
            </div>

            <span className="mg-agent-count">
              {filteredAssessments.length} assessments
            </span>

          </div>

          <div className="mg-agent-filters">

            <div className="mg-agent-search">

              <span>⌕</span>

              <input
                type="text"
                placeholder="Search customer, application or assessment..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />

            </div>

            <select
              value={status}
              onChange={(event) =>
                setStatus(event.target.value)
              }
            >
              <option value="All">
                All statuses
              </option>

              <option value="Draft">
                Draft
              </option>

              <option value="Completed">
                Completed
              </option>
            </select>

          </div>

          <div className="mg-agent-assessment-list">

            {filteredAssessments.length === 0 ? (
              <div className="mg-agent-empty">

                <div className="mg-agent-empty-icon">
                  +
                </div>

                <h3>
                  No assessments found
                </h3>

                <p>
                  Try changing your search or status filter.
                </p>

              </div>
            ) : (
              filteredAssessments.map(
                (assessment) => (
                  <div
                    className="mg-agent-assessment-row"
                    key={assessment.id}
                  >

                    <div className="mg-agent-assessment-main">

                      <div className="mg-agent-avatar">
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
                        <h3>
                          {assessment.customerName}
                        </h3>

                        <span>
                          {assessment.id}
                        </span>

                        <small>
                          {assessment.applicationId}
                        </small>
                      </div>

                    </div>

                    <div className="mg-agent-assessment-amount">

                      <span>
                        Requested
                      </span>

                      <strong>
                        {formatAssessmentCurrency(
                          assessment.requestedAmount
                        )}
                      </strong>

                    </div>

                    <div>

                      <span className="mg-agent-assessment-label">
                        Risk
                      </span>

                      <span
                        className={`mg-agent-risk mg-agent-risk-${assessment.riskLevel.toLowerCase()}`}
                      >
                        {assessment.riskLevel}
                      </span>

                    </div>

                    <div>

                      <span className="mg-agent-assessment-label">
                        Score
                      </span>

                      <strong className="mg-agent-assessment-score">
                        {assessment.score}/25
                      </strong>

                    </div>

                    <div className="mg-agent-assessment-action">

                      <Link
                        to={`/agent/assessments/${assessment.id}`}
                        className="mg-agent-view-button"
                      >
                        View assessment
                      </Link>

                    </div>

                  </div>
                )
              )
            )}

          </div>

        </section>

      </div>
    </DashboardLayout>
  );
}

export default Assessments;

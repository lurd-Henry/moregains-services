import { useEffect, useMemo, useState } from "react";
import {
  Link,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout.jsx";
import {
  initialRecommendations,
  recommendationDecisions,
  formatRecommendationCurrency,
} from "../../data/recommendations.js";
import { initialAssessments } from "../../data/assessments.js";

const STORAGE_KEY = "moregains_agent_recommendations";

function NewRecommendation() {
  const navigate = useNavigate();
const [searchParams] = useSearchParams();

const preselectedAssessment =
  searchParams.get("assessment");
  
  const [assessments, setAssessments] = useState([]);
  const [assessmentId, setAssessmentId] = useState(
  preselectedAssessment || ""
);
  const [decision, setDecision] = useState("Recommended");
  const [recommendedAmount, setRecommendedAmount] = useState("");
  const [conditions, setConditions] = useState("");
  const [reasoning, setReasoning] = useState("");
  const [additionalNotes, setAdditionalNotes] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem(
      "moregains_agent_assessments"
    );

    if (stored) {
      try {
        setAssessments(JSON.parse(stored));
      } catch {
        setAssessments(initialAssessments);
      }
    } else {
      setAssessments(initialAssessments);
    }
  }, []);

  const selectedAssessment = useMemo(
    () =>
      assessments.find(
        (assessment) => assessment.id === assessmentId
      ),
    [assessments, assessmentId]
  );

  useEffect(() => {
    if (selectedAssessment) {
      setRecommendedAmount(
        String(selectedAssessment.requestedAmount || "")
      );

      setReasoning(
        selectedAssessment.notes ||
          "The assessment findings support the recommendation based on the available customer and business information."
      );
    }
  }, [selectedAssessment]);

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    if (!selectedAssessment) {
      setError("Please select a completed assessment.");
      return;
    }

    if (!recommendedAmount || Number(recommendedAmount) < 0) {
      setError("Please enter a valid recommended amount.");
      return;
    }

    if (!reasoning.trim()) {
      setError("Please provide reasoning for this recommendation.");
      return;
    }

    const stored = localStorage.getItem(STORAGE_KEY);

    let recommendations = initialRecommendations;

    if (stored) {
      try {
        recommendations = JSON.parse(stored);
      } catch {
        recommendations = initialRecommendations;
      }
    }

    const recommendation = {
      id: `REC-2026-${Math.floor(
        10000 + Math.random() * 90000
      )}`,

      assessmentId: selectedAssessment.id,

      customerId: selectedAssessment.customerId,

      customerName: selectedAssessment.customerName,

      applicationId: selectedAssessment.applicationId,

      requestedAmount: Number(selectedAssessment.requestedAmount || 0),

      recommendedAmount: Number(recommendedAmount),

      decision,

      conditions: conditions.trim(),

      reasoning: reasoning.trim(),

      additionalNotes: additionalNotes.trim(),

      submittedAt: new Date().toISOString().split("T")[0],

      status: "Submitted",
    };

    const updated = [recommendation, ...recommendations];

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

    navigate(`/agent/recommendations/${recommendation.id}`);
  };

  return (
    <DashboardLayout
      activePage="Recommendations"
      role="agent"
      user={{
        name: "Michael Adeyemi",
        role: "District Agent",
        district: "Abule Egba",
      }}
    >
      <div className="mg-page-heading">
        <div>
          <span className="mg-eyebrow">Agent workflow</span>

          <h1>New Recommendation</h1>

          <p>
            Convert a completed credit assessment into a recommendation
            for admin review.
          </p>
        </div>

        <Link
          to="/agent/recommendations"
          className="mg-secondary-button"
        >
          ← Back to Recommendations
        </Link>
      </div>

      <div className="mg-agent-recommendation-notice">
        <strong>Important:</strong>

        <span>
          This recommendation workflow is a portfolio/demo feature.
          The scoring and recommendation process shown here is not a
          real lending or credit decision system.
        </span>
      </div>

      {error && (
        <div className="mg-form-error">
          {error}
        </div>
      )}

      <form
        className="mg-agent-recommendation-form"
        onSubmit={handleSubmit}
      >
        <section className="mg-agent-form-card">
          <div className="mg-agent-form-card-header">
            <div>
              <span className="mg-eyebrow">01</span>

              <h2>Select Assessment</h2>

              <p>
                Only completed assessments should be submitted for
                recommendation.
              </p>
            </div>
          </div>

          <div className="mg-form-group">
            <label htmlFor="assessment">
              Completed Assessment
            </label>

            <select
              id="assessment"
              value={assessmentId}
              onChange={(event) =>
                setAssessmentId(event.target.value)
              }
              required
            >
              <option value="">
                Select an assessment
              </option>

              {assessments
                .filter(
                  (assessment) =>
                    assessment.status === "Completed"
                )
                .map((assessment) => (
                  <option
                    key={assessment.id}
                    value={assessment.id}
                  >
                    {assessment.customerName} —{" "}
                    {assessment.applicationId} —{" "}
                    {formatRecommendationCurrency(
                      assessment.requestedAmount
                    )}
                  </option>
                ))}
            </select>
          </div>

          {selectedAssessment && (
            <div className="mg-agent-selected-assessment">
              <div>
                <span>Customer</span>
                <strong>
                  {selectedAssessment.customerName}
                </strong>
              </div>

              <div>
                <span>Application</span>
                <strong>
                  {selectedAssessment.applicationId}
                </strong>
              </div>

              <div>
                <span>Requested Amount</span>
                <strong>
                  {formatRecommendationCurrency(
                    selectedAssessment.requestedAmount
                  )}
                </strong>
              </div>

              <div>
                <span>Assessment Score</span>
                <strong>
                  {selectedAssessment.score}/25
                </strong>
              </div>

              <div>
                <span>Risk Level</span>
                <strong>
                  {selectedAssessment.riskLevel}
                </strong>
              </div>
            </div>
          )}
        </section>

        <section className="mg-agent-form-card">
          <div className="mg-agent-form-card-header">
            <div>
              <span className="mg-eyebrow">02</span>

              <h2>Recommendation Decision</h2>

              <p>
                Choose the recommendation that best reflects your
                assessment findings.
              </p>
            </div>
          </div>

          <div className="mg-recommendation-decision-grid">
            {recommendationDecisions.map((item) => (
              <label
                key={item.value}
                className={`mg-recommendation-decision ${
                  decision === item.value ? "selected" : ""
                }`}
              >
                <input
                  type="radio"
                  name="decision"
                  value={item.value}
                  checked={decision === item.value}
                  onChange={(event) =>
                    setDecision(event.target.value)
                  }
                />

                <span className="mg-recommendation-radio" />

                <span>
                  <strong>{item.label}</strong>

                  <small>{item.description}</small>
                </span>
              </label>
            ))}
          </div>
        </section>

        <section className="mg-agent-form-card">
          <div className="mg-agent-form-card-header">
            <div>
              <span className="mg-eyebrow">03</span>

              <h2>Recommended Amount</h2>

              <p>
                Enter the amount you are recommending for admin
                consideration.
              </p>
            </div>
          </div>

          <div className="mg-form-grid">
            <div className="mg-form-group">
              <label htmlFor="recommendedAmount">
                Recommended Loan Amount
              </label>

              <div className="mg-money-input">
                <span>₦</span>

                <input
                  id="recommendedAmount"
                  type="number"
                  min="0"
                  step="1000"
                  value={recommendedAmount}
                  onChange={(event) =>
                    setRecommendedAmount(event.target.value)
                  }
                  placeholder="250000"
                  required
                />
              </div>

              <small>
                This is a recommendation only. Final approval is
                handled by the appropriate admin role.
              </small>
            </div>
          </div>
        </section>

        <section className="mg-agent-form-card">
          <div className="mg-agent-form-card-header">
            <div>
              <span className="mg-eyebrow">04</span>

              <h2>Reasoning & Conditions</h2>

              <p>
                Explain why you reached this recommendation.
              </p>
            </div>
          </div>

          <div className="mg-form-group">
            <label htmlFor="reasoning">
              Recommendation Reasoning
            </label>

            <textarea
              id="reasoning"
              rows="5"
              value={reasoning}
              onChange={(event) =>
                setReasoning(event.target.value)
              }
              placeholder="Explain the main factors supporting your recommendation..."
              required
            />
          </div>

          <div className="mg-form-group">
            <label htmlFor="conditions">
              Conditions
            </label>

            <textarea
              id="conditions"
              rows="4"
              value={conditions}
              onChange={(event) =>
                setConditions(event.target.value)
              }
              placeholder="Enter any conditions that should be satisfied..."
            />
          </div>

          <div className="mg-form-group">
            <label htmlFor="additionalNotes">
              Additional Notes
            </label>

            <textarea
              id="additionalNotes"
              rows="4"
              value={additionalNotes}
              onChange={(event) =>
                setAdditionalNotes(event.target.value)
              }
              placeholder="Add any other information the reviewing admin should know..."
            />
          </div>
        </section>

        <div className="mg-agent-recommendation-submit">
          <Link
            to="/agent/recommendations"
            className="mg-secondary-button"
          >
            Cancel
          </Link>

          <button
            type="submit"
            className="mg-primary-button"
          >
            Submit Recommendation →
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
}

export default NewRecommendation;

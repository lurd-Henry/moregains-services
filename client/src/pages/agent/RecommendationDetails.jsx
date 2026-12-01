import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout.jsx";
import {
  initialRecommendations,
  formatRecommendationCurrency,
  getRecommendationDecisionClass,
} from "../../data/recommendations.js";

const STORAGE_KEY = "moregains_agent_recommendations";

function RecommendationDetails() {
  const { id } = useParams();

  const [recommendation, setRecommendation] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);

    let recommendations = initialRecommendations;

    if (stored) {
      try {
        recommendations = JSON.parse(stored);
      } catch {
        recommendations = initialRecommendations;
      }
    }

    const found = recommendations.find(
      (item) => item.id === id
    );

    setRecommendation(found || null);
  }, [id]);

  if (!recommendation) {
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
        <div className="mg-empty-state">
          <div className="mg-empty-icon">!</div>

          <h3>Recommendation not found</h3>

          <p>
            The recommendation you're looking for does not exist
            or may have been removed.
          </p>

          <Link
            to="/agent/recommendations"
            className="mg-primary-button"
          >
            Back to Recommendations
          </Link>
        </div>
      </DashboardLayout>
    );
  }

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
          <span className="mg-eyebrow">
            {recommendation.id}
          </span>

          <h1>{recommendation.customerName}</h1>

          <p>
            Recommendation for application{" "}
            {recommendation.applicationId}
          </p>
        </div>

        <Link
          to="/agent/recommendations"
          className="mg-secondary-button"
        >
          ← Back
        </Link>
      </div>

      <div className="mg-agent-recommendation-hero">
        <div>
          <span>Recommendation</span>

          <strong
            className={`mg-agent-recommendation-badge large ${getRecommendationDecisionClass(
              recommendation.decision
            )}`}
          >
            {recommendation.decision}
          </strong>
        </div>

        <div>
          <span>Recommended Amount</span>

          <strong>
            {formatRecommendationCurrency(
              recommendation.recommendedAmount
            )}
          </strong>
        </div>

        <div>
          <span>Submitted</span>

          <strong>{recommendation.submittedAt}</strong>
        </div>

        <div>
          <span>Status</span>

          <strong>{recommendation.status}</strong>
        </div>
      </div>

      <div className="mg-agent-recommendation-detail-grid">
        <section className="mg-agent-detail-card">
          <div className="mg-agent-detail-card-header">
            <span className="mg-eyebrow">
              Application
            </span>

            <h2>Loan Summary</h2>
          </div>

          <div className="mg-agent-detail-list">
            <div>
              <span>Customer</span>
              <strong>
                {recommendation.customerName}
              </strong>
            </div>

            <div>
              <span>Application ID</span>
              <strong>
                {recommendation.applicationId}
              </strong>
            </div>

            <div>
              <span>Assessment ID</span>
              <strong>
                {recommendation.assessmentId}
              </strong>
            </div>

            <div>
              <span>Requested Amount</span>
              <strong>
                {formatRecommendationCurrency(
                  recommendation.requestedAmount
                )}
              </strong>
            </div>

            <div>
              <span>Recommended Amount</span>
              <strong>
                {formatRecommendationCurrency(
                  recommendation.recommendedAmount
                )}
              </strong>
            </div>
          </div>
        </section>

        <section className="mg-agent-detail-card">
          <div className="mg-agent-detail-card-header">
            <span className="mg-eyebrow">
              Recommendation
            </span>

            <h2>Agent Reasoning</h2>
          </div>

          <div className="mg-agent-detail-text">
            <h3>Reasoning</h3>

            <p>{recommendation.reasoning}</p>

            <h3>Conditions</h3>

            <p>
              {recommendation.conditions ||
                "No specific conditions were added."}
            </p>

            <h3>Additional Notes</h3>

            <p>
              {recommendation.additionalNotes ||
                "No additional notes were added."}
            </p>
          </div>
        </section>
      </div>

      <div className="mg-agent-related-links">
        <Link
          to={`/agent/assessments/${recommendation.assessmentId}`}
          className="mg-secondary-button"
        >
          View Credit Assessment
        </Link>

        <Link
          to={`/agent/customers/${recommendation.customerId}`}
          className="mg-secondary-button"
        >
          View Customer
        </Link>
      </div>

      <div className="mg-agent-recommendation-admin-note">
        <strong>Next step:</strong>

        <span>
          This recommendation is now ready to be consumed by the
          admin review workflow.
        </span>
      </div>
    </DashboardLayout>
  );
}

export default RecommendationDetails;

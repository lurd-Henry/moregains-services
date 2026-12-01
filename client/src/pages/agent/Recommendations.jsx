import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout.jsx";
import {
  initialRecommendations,
  formatRecommendationCurrency,
  getRecommendationDecisionClass,
} from "../../data/recommendations.js";

const STORAGE_KEY = "moregains_agent_recommendations";

function Recommendations() {
  const [recommendations, setRecommendations] = useState([]);
  const [search, setSearch] = useState("");
  const [decisionFilter, setDecisionFilter] = useState("All");

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (stored) {
      try {
        setRecommendations(JSON.parse(stored));
      } catch {
        setRecommendations(initialRecommendations);
      }
    } else {
      setRecommendations(initialRecommendations);
    }
  }, []);

  const filteredRecommendations = recommendations.filter((recommendation) => {
    const query = search.toLowerCase();

    const matchesSearch =
      recommendation.customerName.toLowerCase().includes(query) ||
      recommendation.id.toLowerCase().includes(query) ||
      recommendation.applicationId.toLowerCase().includes(query);

    const matchesDecision =
      decisionFilter === "All" ||
      recommendation.decision === decisionFilter;

    return matchesSearch && matchesDecision;
  });

  const total = recommendations.length;

  const recommended = recommendations.filter(
    (item) => item.decision === "Recommended"
  ).length;

  const conditional = recommendations.filter(
    (item) => item.decision === "Recommended with Conditions"
  ).length;

  const review = recommendations.filter(
    (item) => item.decision === "Needs Further Review"
  ).length;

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
          <span className="mg-eyebrow">Credit workflow</span>

          <h1>Recommendations</h1>

          <p>
            Review your completed assessments and submit lending
            recommendations for admin review.
          </p>
        </div>

        <Link
          to="/agent/recommendations/new"
          className="mg-primary-button"
        >
          + New Recommendation
        </Link>
      </div>

      <div className="mg-agent-recommendation-stats">
        <div className="mg-agent-recommendation-stat">
          <span>Total</span>
          <strong>{total}</strong>
          <small>Submitted recommendations</small>
        </div>

        <div className="mg-agent-recommendation-stat">
          <span>Recommended</span>
          <strong>{recommended}</strong>
          <small>Suitable for approval</small>
        </div>

        <div className="mg-agent-recommendation-stat">
          <span>Conditional</span>
          <strong>{conditional}</strong>
          <small>Require conditions</small>
        </div>

        <div className="mg-agent-recommendation-stat">
          <span>Further Review</span>
          <strong>{review}</strong>
          <small>Need more information</small>
        </div>
      </div>

      <div className="mg-agent-filter-card">
        <div className="mg-agent-search">
          <input
            type="search"
            placeholder="Search customer, recommendation or application..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="mg-agent-filter-buttons">
          {[
            "All",
            "Recommended",
            "Recommended with Conditions",
            "Do Not Recommend",
            "Needs Further Review",
          ].map((decision) => (
            <button
              key={decision}
              type="button"
              className={decisionFilter === decision ? "active" : ""}
              onClick={() => setDecisionFilter(decision)}
            >
              {decision}
            </button>
          ))}
        </div>
      </div>

      {filteredRecommendations.length === 0 ? (
        <div className="mg-empty-state">
          <div className="mg-empty-icon">✓</div>

          <h3>No recommendations found</h3>

          <p>
            Try changing your search or filter, or create a new
            recommendation.
          </p>

          <Link
            to="/agent/recommendations/new"
            className="mg-primary-button"
          >
            Create Recommendation
          </Link>
        </div>
      ) : (
        <div className="mg-agent-recommendation-list">
          {filteredRecommendations.map((recommendation) => (
            <Link
              key={recommendation.id}
              to={`/agent/recommendations/${recommendation.id}`}
              className="mg-agent-recommendation-row"
            >
              <div className="mg-agent-recommendation-main">
                <div className="mg-agent-recommendation-top">
                  <span className="mg-agent-recommendation-id">
                    {recommendation.id}
                  </span>

                  <span
                    className={`mg-agent-recommendation-badge ${getRecommendationDecisionClass(
                      recommendation.decision
                    )}`}
                  >
                    {recommendation.decision}
                  </span>
                </div>

                <h3>{recommendation.customerName}</h3>

                <p>
                  {recommendation.applicationId} · Assessment{" "}
                  {recommendation.assessmentId}
                </p>

                <div className="mg-agent-recommendation-amounts">
                  <div>
                    <span>Requested</span>
                    <strong>
                      {formatRecommendationCurrency(
                        recommendation.requestedAmount
                      )}
                    </strong>
                  </div>

                  <div>
                    <span>Recommended</span>
                    <strong>
                      {formatRecommendationCurrency(
                        recommendation.recommendedAmount
                      )}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="mg-agent-recommendation-action">
                <span>View recommendation</span>
                <span>→</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

export default Recommendations;

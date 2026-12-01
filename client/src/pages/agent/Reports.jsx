import { useMemo, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout.jsx";

function Reports() {
  const [period, setPeriod] = useState("This Month");

  const reportData = useMemo(() => {
    const data = {
      "This Month": {
        customers: 48,
        verifications: 36,
        visits: 29,
        assessments: 31,
        recommendations: 24,
        approved: 18,
        pending: 7,
        rejected: 4,
      },

      "Last Month": {
        customers: 42,
        verifications: 33,
        visits: 27,
        assessments: 28,
        recommendations: 21,
        approved: 15,
        pending: 9,
        rejected: 3,
      },

      "Last 3 Months": {
        customers: 119,
        verifications: 94,
        visits: 78,
        assessments: 82,
        recommendations: 63,
        approved: 47,
        pending: 18,
        rejected: 9,
      },

      "This Year": {
        customers: 386,
        verifications: 302,
        visits: 251,
        assessments: 268,
        recommendations: 207,
        approved: 151,
        pending: 38,
        rejected: 18,
      },
    };

    return data[period];
  }, [period]);

  const completionRate = Math.round(
    (reportData.assessments /
      Math.max(reportData.verifications, 1)) *
      100
  );

  const recommendationRate = Math.round(
    (reportData.recommendations /
      Math.max(reportData.assessments, 1)) *
      100
  );

  const approvalRate = Math.round(
    (reportData.approved /
      Math.max(reportData.recommendations, 1)) *
      100
  );

  return (
    <DashboardLayout
      activePage="Reports"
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
            Performance & activity
          </span>

          <h1>Reports</h1>

          <p>
            Track your customer activity, field work, assessments
            and recommendation performance.
          </p>
        </div>

        <div className="mg-agent-report-period">
          <label htmlFor="reportPeriod">
            Reporting period
          </label>

          <select
            id="reportPeriod"
            value={period}
            onChange={(event) => setPeriod(event.target.value)}
          >
            <option>This Month</option>
            <option>Last Month</option>
            <option>Last 3 Months</option>
            <option>This Year</option>
          </select>
        </div>
      </div>

      <section className="mg-agent-report-hero">
        <div>
          <span className="mg-eyebrow">
            {period}
          </span>

          <h2>Agent Activity Overview</h2>

          <p>
            A snapshot of your activity as a district agent
            within the selected reporting period.
          </p>
        </div>

        <div className="mg-agent-report-hero-stat">
          <span>Total Customers</span>
          <strong>{reportData.customers}</strong>
          <small>
            Customers currently assigned
          </small>
        </div>
      </section>

      <div className="mg-agent-report-stat-grid">
        <div className="mg-agent-report-stat-card">
          <div className="mg-agent-report-stat-icon">
            👥
          </div>

          <span>Customers</span>

          <strong>{reportData.customers}</strong>

          <small>
            Assigned customers
          </small>
        </div>

        <div className="mg-agent-report-stat-card">
          <div className="mg-agent-report-stat-icon">
            ✓
          </div>

          <span>Verifications</span>

          <strong>{reportData.verifications}</strong>

          <small>
            Customer verifications
          </small>
        </div>

        <div className="mg-agent-report-stat-card">
          <div className="mg-agent-report-stat-icon">
            📍
          </div>

          <span>Field Visits</span>

          <strong>{reportData.visits}</strong>

          <small>
            Completed visits
          </small>
        </div>

        <div className="mg-agent-report-stat-card">
          <div className="mg-agent-report-stat-icon">
            📋
          </div>

          <span>Assessments</span>

          <strong>{reportData.assessments}</strong>

          <small>
            Credit assessments
          </small>
        </div>

        <div className="mg-agent-report-stat-card">
          <div className="mg-agent-report-stat-icon">
            ★
          </div>

          <span>Recommendations</span>

          <strong>{reportData.recommendations}</strong>

          <small>
            Submitted recommendations
          </small>
        </div>

        <div className="mg-agent-report-stat-card">
          <div className="mg-agent-report-stat-icon">
            ₦
          </div>

          <span>Approved</span>

          <strong>{reportData.approved}</strong>

          <small>
            Recommended applications approved
          </small>
        </div>
      </div>

      <div className="mg-agent-report-main-grid">
        <section className="mg-agent-report-card">
          <div className="mg-agent-report-card-heading">
            <div>
              <span className="mg-eyebrow">
                Workflow
              </span>

              <h2>Activity Progress</h2>
            </div>
          </div>

          <div className="mg-agent-report-progress-list">
            <div className="mg-agent-report-progress-item">
              <div>
                <span>
                  Customer Verification
                </span>

                <strong>
                  {reportData.verifications}
                </strong>
              </div>

              <div className="mg-agent-report-progress-track">
                <div
                  style={{
                    width: `${Math.min(
                      reportData.verifications,
                      100
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div className="mg-agent-report-progress-item">
              <div>
                <span>
                  Field Visits
                </span>

                <strong>
                  {reportData.visits}
                </strong>
              </div>

              <div className="mg-agent-report-progress-track">
                <div
                  style={{
                    width: `${Math.min(
                      reportData.visits,
                      100
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div className="mg-agent-report-progress-item">
              <div>
                <span>
                  Credit Assessments
                </span>

                <strong>
                  {reportData.assessments}
                </strong>
              </div>

              <div className="mg-agent-report-progress-track">
                <div
                  style={{
                    width: `${Math.min(
                      reportData.assessments,
                      100
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div className="mg-agent-report-progress-item">
              <div>
                <span>
                  Recommendations
                </span>

                <strong>
                  {reportData.recommendations}
                </strong>
              </div>

              <div className="mg-agent-report-progress-track">
                <div
                  style={{
                    width: `${Math.min(
                      reportData.recommendations,
                      100
                    )}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="mg-agent-report-card">
          <div className="mg-agent-report-card-heading">
            <div>
              <span className="mg-eyebrow">
                Performance
              </span>

              <h2>Workflow Conversion</h2>
            </div>
          </div>

          <div className="mg-agent-report-rates">
            <div>
              <div className="mg-agent-report-rate-circle">
                <span>{completionRate}%</span>
              </div>

              <div>
                <strong>Assessment Rate</strong>

                <p>
                  Assessments completed relative to
                  verifications.
                </p>
              </div>
            </div>

            <div>
              <div className="mg-agent-report-rate-circle">
                <span>{recommendationRate}%</span>
              </div>

              <div>
                <strong>Recommendation Rate</strong>

                <p>
                  Assessments that resulted in
                  recommendations.
                </p>
              </div>
            </div>

            <div>
              <div className="mg-agent-report-rate-circle">
                <span>{approvalRate}%</span>
              </div>

              <div>
                <strong>Approval Rate</strong>

                <p>
                  Recommendations that reached
                  approval.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      <div className="mg-agent-report-main-grid">
        <section className="mg-agent-report-card">
          <div className="mg-agent-report-card-heading">
            <div>
              <span className="mg-eyebrow">
                Application outcomes
              </span>

              <h2>Recommendation Outcomes</h2>
            </div>
          </div>

          <div className="mg-agent-report-outcomes">
            <div className="mg-agent-report-outcome recommended">
              <span>Approved</span>
              <strong>{reportData.approved}</strong>
            </div>

            <div className="mg-agent-report-outcome pending">
              <span>Pending</span>
              <strong>{reportData.pending}</strong>
            </div>

            <div className="mg-agent-report-outcome rejected">
              <span>Rejected</span>
              <strong>{reportData.rejected}</strong>
            </div>
          </div>
        </section>

        <section className="mg-agent-report-card">
          <div className="mg-agent-report-card-heading">
            <div>
              <span className="mg-eyebrow">
                Current workload
              </span>

              <h2>Pending Work</h2>
            </div>
          </div>

          <div className="mg-agent-report-workload">
            <div>
              <span>Pending Verifications</span>
              <strong>12</strong>
            </div>

            <div>
              <span>Upcoming Visits</span>
              <strong>7</strong>
            </div>

            <div>
              <span>Assessments Due</span>
              <strong>5</strong>
            </div>

            <div>
              <span>Recommendations</span>
              <strong>3</strong>
            </div>
          </div>
        </section>
      </div>

      <section className="mg-agent-report-card">
        <div className="mg-agent-report-card-heading">
          <div>
            <span className="mg-eyebrow">
              Recent activity
            </span>

            <h2>Latest Agent Activity</h2>
          </div>
        </div>

        <div className="mg-agent-report-activity">
          <div>
            <span className="mg-agent-report-activity-dot" />

            <div>
              <strong>
                Credit assessment completed
              </strong>

              <p>
                Grace Adeyemi — MG-2026-00108
              </p>
            </div>

            <time>Today, 10:42 AM</time>
          </div>

          <div>
            <span className="mg-agent-report-activity-dot" />

            <div>
              <strong>
                Recommendation submitted
              </strong>

              <p>
                David Okoro — MG-2026-00076
              </p>
            </div>

            <time>Yesterday, 4:18 PM</time>
          </div>

          <div>
            <span className="mg-agent-report-activity-dot" />

            <div>
              <strong>
                Field visit completed
              </strong>

              <p>
                Business verification — Abule Egba
              </p>
            </div>

            <time>Nov 29, 2:35 PM</time>
          </div>

          <div>
            <span className="mg-agent-report-activity-dot" />

            <div>
              <strong>
                Customer verification completed
              </strong>

              <p>
                New customer registration
              </p>
            </div>

            <time>Nov 28, 11:20 AM</time>
          </div>
        </div>
      </section>

      <div className="mg-agent-report-disclaimer">
        <strong>Demo reporting data:</strong>

        <span>
          These figures are sample portfolio data for the Moregains
          demo application. Production reports will be generated
          from verified backend records and role-based permissions.
        </span>
      </div>
    </DashboardLayout>
  );
}

export default Reports;

import { Link, useParams } from "react-router-dom";

import {
  ArrowLeft,
  FileText,
  CalendarDays,
  Wallet,
  Clock,
  CheckCircle2,
  Circle,
  XCircle,
  UserRound,
  MapPin,
  Info,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";

import {
  applications,
  formatCurrency,
  formatDate,
} from "../../data/applications";

function ApplicationDetails() {
  const { id } = useParams();

  const application = applications.find((item) => item.id === id);

  if (!application) {
    return (
      <DashboardLayout
        role="customer"
        activePage="Application Details"
        user={{ name: "Henry Lawson", initials: "HL" }}
      >
        <div className="mg-application-not-found">
          <FileText size={42} />
          <h2>Application not found</h2>
          <p>We couldn't find an application with that reference number.</p>

          <Link to="/dashboard/applications" className="mg-primary-button">
            Back to Applications
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const statusClass = application.status.toLowerCase().replaceAll(" ", "-");

  const isRejected = application.status === "Rejected";

  return (
    <DashboardLayout
      role="customer"
      activePage="Application Details"
      user={{ name: "Henry Lawson", initials: "HL" }}
    >
      <div className="mg-application-details-heading">

        <Link to="/dashboard/applications" className="mg-back-link">
          <ArrowLeft size={17} />
          Back to Applications
        </Link>

        <span className={`mg-application-status ${statusClass}`}>
          {application.status === "Approved" ? (
            <CheckCircle2 size={15} />
          ) : isRejected ? (
            <XCircle size={15} />
          ) : (
            <Clock size={15} />
          )}
          {application.status}
        </span>

      </div>

      <div className="mg-application-detail-banner">

        <div>
          <span>APPLICATION REFERENCE</span>
          <h1>{application.id}</h1>
          <p>{application.type}</p>
        </div>

        <div className="mg-application-detail-amount">
          <small>Requested Amount</small>
          <h2>{formatCurrency(application.amount)}</h2>
        </div>

      </div>

      <div className="mg-application-details-grid">

        <div className="mg-application-details-main">

          <section className="mg-applications-card">
            <div className="mg-detail-section-heading">
              <div>
                <h3>Application Journey</h3>
                <p>Follow the progress of your application.</p>
              </div>
              <span>{application.progress}%</span>
            </div>

            <div className="mg-detail-progress-track">
              <span style={{ width: `${application.progress}%` }} />
            </div>

            <div className="mg-application-timeline">

              {application.timeline.map((step, index) => (
                <div
                  className={`mg-timeline-item ${step.status}`}
                  key={`${step.title}-${index}`}
                >
                  <div className="mg-timeline-marker">
                    {step.status === "completed" ? (
                      <CheckCircle2 size={20} />
                    ) : step.status === "rejected" ? (
                      <XCircle size={20} />
                    ) : step.status === "current" ? (
                      <Clock size={20} />
                    ) : (
                      <Circle size={19} />
                    )}
                  </div>

                  <div className="mg-timeline-content">
                    <h4>{step.title}</h4>
                    <span>{step.date}</span>

                    {step.status === "current" && (
                      <small>Current stage</small>
                    )}

                    {step.status === "rejected" && (
                      <small>Application decision recorded</small>
                    )}
                  </div>
                </div>
              ))}

            </div>
          </section>

          <section className="mg-applications-card mg-application-purpose">
            <div className="mg-detail-section-heading">
              <div>
                <h3>Application Purpose</h3>
                <p>Information provided with your application.</p>
              </div>
            </div>

            <p>{application.description}</p>

            <div className="mg-purpose-highlight">
              <Info size={18} />
              <span>{application.purpose}</span>
            </div>
          </section>

        </div>

        <aside className="mg-application-details-side">

          <section className="mg-applications-card">
            <h3>Loan Information</h3>

            <div className="mg-detail-info-row">
              <span>Loan type</span>
              <strong>{application.type}</strong>
            </div>

            <div className="mg-detail-info-row">
              <span>Requested amount</span>
              <strong>{formatCurrency(application.amount)}</strong>
            </div>

            <div className="mg-detail-info-row">
              <span>Duration</span>
              <strong>{application.duration}</strong>
            </div>

            <div className="mg-detail-info-row">
              <span>Proposed interest</span>
              <strong>{application.interestRate}</strong>
            </div>

            <div className="mg-detail-info-row">
              <span>Submission date</span>
              <strong>{formatDate(application.date)}</strong>
            </div>
          </section>

          <section className="mg-applications-card">
            <h3>Assigned Field Agent</h3>

            <div className="mg-assigned-agent">
              <div className="mg-assigned-agent-avatar">
                <UserRound size={21} />
              </div>

              <div>
                <strong>{application.agent}</strong>
                <span>Field Agent</span>
              </div>
            </div>

            <div className="mg-detail-info-row">
              <span>District</span>
              <strong>
                <MapPin size={13} />
                {application.district}
              </strong>
            </div>
          </section>

          {isRejected && (
            <div className="mg-application-decision-alert">
              <XCircle size={20} />
              <div>
                <strong>Application not approved</strong>
                <p>
                  Your application was not approved. Contact support for
                  information about the decision.
                </p>
              </div>
            </div>
          )}

          {application.status === "Approved" && (
            <div className="mg-application-approved-alert">
              <CheckCircle2 size={20} />
              <div>
                <strong>Application approved</strong>
                <p>
                  Your application has been approved. Disbursement is the
                  next stage.
                </p>
              </div>
            </div>
          )}

        </aside>

      </div>
    </DashboardLayout>
  );
}

export default ApplicationDetails;

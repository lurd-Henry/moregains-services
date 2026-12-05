import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  ArrowLeft,
  Wallet,
  CalendarDays,
  CircleCheck,
  Clock3,
  TrendingUp,
  Receipt,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout.jsx";
import api from "../../services/api";

const formatLoanCurrency = (amount) => {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);
};

const formatLoanDate = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getDisplayStatus = (status) => {
  const statuses = {
    active: "Active",
    overdue: "Overdue",
    completed: "Completed",
    defaulted: "Defaulted",
    pending: "Pending Disbursement",
    cancelled: "Cancelled",
    confirmed: "Confirmed",
    rejected: "Rejected",
  };

  return statuses[status?.toLowerCase()] || status || "Unknown";
};

const getStatusClass = (status) => {
  const normalized = status?.toLowerCase();

  if (["active", "confirmed"].includes(normalized)) {
    return "active";
  }

  if (normalized === "completed") {
    return "completed";
  }

  if (["overdue", "defaulted", "rejected"].includes(normalized)) {
    return "overdue";
  }

  return "pending";
};

function LoanDetails() {
  const { id } = useParams();

  const [loan, setLoan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchLoan = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/api/loans/${id}`);

      setLoan(response.data.loan);
    } catch (err) {
      console.error("Failed to fetch loan details:", err);

      setError(
        err.response?.data?.message ||
        "Unable to retrieve this loan. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoan();
  }, [id]);

  if (loading) {
    return (
      <DashboardLayout role="customer" activePage="Loans">
        <div className="mg-loan-empty">
          <RefreshCw size={30} />
          <h2>Loading loan details...</h2>
          <p>Please wait while we retrieve your loan information.</p>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !loan) {
    return (
      <DashboardLayout role="customer" activePage="Loans">
        <div className="mg-loan-empty">
          <AlertCircle size={32} />

          <h2>
            {error ? "Unable to load loan" : "Loan not found"}
          </h2>

          <p>
            {error || "We couldn't find a loan with this reference."}
          </p>

          <button type="button" onClick={fetchLoan}>
            Try again
          </button>

          <Link to="/dashboard/loans">
            Return to My Loans
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const status = getDisplayStatus(loan.status);

  const principal = Number(loan.principal_amount || 0);
  const amountPaid = Number(loan.amount_paid || 0);
  const outstanding = Number(loan.outstanding_balance || 0);
  const interestRate = Number(loan.interest_rate || 0);

  const duration =
    loan.approved_duration ||
    loan.requested_duration;

  const progress =
    loan.status?.toLowerCase() === "completed"
      ? 100
      : principal > 0
        ? Math.min(
            100,
            Math.max(0, Math.round((amountPaid / principal) * 100))
          )
        : 0;

  const repayments = loan.repayments || [];

  return (
    <DashboardLayout role="customer" activePage="Loans">
      <Link
        to="/dashboard/loans"
        className="mg-loan-back"
      >
        <ArrowLeft size={17} />
        Back to My Loans
      </Link>

      <div className="mg-page-heading mg-loan-detail-heading">
        <div>
          <span className="mg-eyebrow">
            LOAN OVERVIEW
          </span>

          <h1>{loan.loan_number}</h1>

          <p>
            Application reference:{" "}
            {loan.application_number || "Not available"}
          </p>
        </div>

        <span
          className={`mg-loan-status ${getStatusClass(loan.status)}`}
        >
          {status}
        </span>
      </div>

      <section className="mg-loan-detail-hero">
        <div>
          <span>Outstanding balance</span>

          <h2>
            {formatLoanCurrency(outstanding)}
          </h2>

          <p>
            Original loan amount:{" "}
            {formatLoanCurrency(principal)}
          </p>
        </div>

        <div className="mg-loan-detail-hero-icon">
          <Wallet size={34} />
        </div>
      </section>

      <section className="mg-loan-detail-stats">
        <div>
          <span>Principal amount</span>
          <strong>{formatLoanCurrency(principal)}</strong>
        </div>

        <div>
          <span>Amount paid</span>
          <strong>{formatLoanCurrency(amountPaid)}</strong>
        </div>

        <div>
          <span>Outstanding balance</span>
          <strong>{formatLoanCurrency(outstanding)}</strong>
        </div>

        <div>
          <span>Interest rate</span>
          <strong>{interestRate}%</strong>
        </div>
      </section>

      <div className="mg-loan-detail-grid">
        <section className="mg-loan-detail-panel">
          <div className="mg-loan-panel-heading">
            <div>
              <h2>Repayment progress</h2>

              <p>
                Your progress towards completing this loan.
              </p>
            </div>

            <TrendingUp size={20} />
          </div>

          <div className="mg-loan-large-progress">
            <div
              className="mg-loan-large-progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="mg-loan-progress-label">
            <span>
              {formatLoanCurrency(amountPaid)} paid
            </span>

            <strong>{progress}%</strong>
          </div>

          <div className="mg-loan-detail-information">
            <div>
              <span>Loan activation date</span>

              <strong>
                {formatLoanDate(loan.activated_at)}
              </strong>
            </div>

            <div>
              <span>Repayment due date</span>

              <strong>
                {formatLoanDate(loan.repayment_due_date)}
              </strong>
            </div>

            <div>
              <span>Loan duration</span>

              <strong>
                {duration ? `${duration} months` : "Not available"}
              </strong>
            </div>

            <div>
              <span>Loan interest rate</span>

              <strong>{interestRate}%</strong>
            </div>
          </div>
        </section>

        <section className="mg-loan-detail-panel">
          <div className="mg-loan-panel-heading">
            <div>
              <h2>Repayment history</h2>

              <p>
                Your submitted and confirmed payments.
              </p>
            </div>

            <Receipt size={20} />
          </div>

          {repayments.length > 0 ? (
            <div className="mg-loan-repayment-list">
              {repayments.map((payment) => {
                const paymentStatus = getDisplayStatus(
                  payment.status
                );

                return (
                  <div
                    className="mg-loan-repayment-item"
                    key={payment.id}
                  >
                    <div className="mg-loan-repayment-icon">
                      {payment.status === "confirmed" ? (
                        <CircleCheck size={19} />
                      ) : (
                        <Clock3 size={19} />
                      )}
                    </div>

                    <div className="mg-loan-repayment-info">
                      <strong>
                        {formatLoanCurrency(payment.amount)}
                      </strong>

                      <span>
                        {formatLoanDate(payment.submitted_at)}
                      </span>

                      <span>
                        {payment.payment_method?.replace(/_/g, " ")}
                      </span>

                      {payment.transaction_reference && (
                        <span>
                          Ref: {payment.transaction_reference}
                        </span>
                      )}
                    </div>

                    <span
                      className={`mg-loan-status ${getStatusClass(
                        payment.status
                      )}`}
                    >
                      {paymentStatus}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mg-loan-no-payments">
              <CalendarDays size={25} />

              <p>
                No repayment records are available for this loan yet.
              </p>
            </div>
          )}
        </section>
      </div>

      {loan.status?.toLowerCase() === "active" && (
        <div className="mg-loan-payment-notice">
          <CalendarDays size={20} />

          <div>
            <strong>Repayment information</strong>

            <p>
              Your recorded repayment due date is{" "}
              {formatLoanDate(loan.repayment_due_date)}.
            </p>
          </div>
        </div>
      )}

      {loan.status?.toLowerCase() === "pending" && (
        <div className="mg-loan-payment-notice">
          <Clock3 size={20} />

          <div>
            <strong>Awaiting disbursement</strong>

            <p>
              Your loan is awaiting disbursement.
              Repayment information will become available
              when the loan is activated.
            </p>
          </div>
        </div>
      )}

      {loan.status?.toLowerCase() === "completed" && (
        <div className="mg-loan-payment-notice">
          <CircleCheck size={20} />

          <div>
            <strong>Loan completed</strong>

            <p>
              This loan has been marked as fully repaid.
            </p>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default LoanDetails;

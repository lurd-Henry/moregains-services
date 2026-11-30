import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Wallet,
  CalendarDays,
  CircleCheck,
  Clock3,
  TrendingUp,
  Receipt,
} from "lucide-react";

import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import {
  loans,
  formatLoanCurrency,
  formatLoanDate,
} from "../../data/loans";

function LoanDetails() {
  const { id } = useParams();
  const loan = loans.find((item) => item.id === id);

  if (!loan) {
    return (
      <DashboardLayout role="customer" activePage="Loans">
        <div className="mg-loan-empty">
          <Wallet size={32} />
          <h2>Loan not found</h2>
          <p>We couldn't find a loan with this reference.</p>
          <Link to="/dashboard/loans">Return to My Loans</Link>
        </div>
      </DashboardLayout>
    );
  }

  const getStatusClass = () => {
    if (loan.status === "Active") return "active";
    if (loan.status === "Completed") return "completed";
    return "pending";
  };

  return (
    <DashboardLayout role="customer" activePage="Loans">
      <Link to="/dashboard/loans" className="mg-loan-back">
        <ArrowLeft size={17} />
        Back to My Loans
      </Link>

      <div className="mg-page-heading mg-loan-detail-heading">
        <div>
          <span className="mg-eyebrow">LOAN OVERVIEW</span>
          <h1>{loan.name}</h1>
          <p>Reference: {loan.id}</p>
        </div>

        <span className={`mg-loan-status ${getStatusClass()}`}>
          {loan.status}
        </span>
      </div>

      <section className="mg-loan-detail-hero">
        <div>
          <span>Outstanding balance</span>
          <h2>{formatLoanCurrency(loan.outstandingBalance)}</h2>
          <p>
            Original loan amount: {formatLoanCurrency(loan.amount)}
          </p>
        </div>

        <div className="mg-loan-detail-hero-icon">
          <Wallet size={34} />
        </div>
      </section>

      <section className="mg-loan-detail-stats">
        <div>
          <span>Total repayment</span>
          <strong>{formatLoanCurrency(loan.totalRepayment)}</strong>
        </div>

        <div>
          <span>Amount paid</span>
          <strong>{formatLoanCurrency(loan.amountPaid)}</strong>
        </div>

        <div>
          <span>Monthly repayment</span>
          <strong>{formatLoanCurrency(loan.monthlyRepayment)}</strong>
        </div>

        <div>
          <span>Interest rate</span>
          <strong>{loan.interestRate}%</strong>
        </div>
      </section>

      <div className="mg-loan-detail-grid">
        <section className="mg-loan-detail-panel">
          <div className="mg-loan-panel-heading">
            <div>
              <h2>Repayment progress</h2>
              <p>Your progress towards completing this loan.</p>
            </div>
            <TrendingUp size={20} />
          </div>

          <div className="mg-loan-large-progress">
            <div
              className="mg-loan-large-progress-fill"
              style={{ width: `${loan.progress}%` }}
            />
          </div>

          <div className="mg-loan-progress-label">
            <span>{formatLoanCurrency(loan.amountPaid)} paid</span>
            <strong>{loan.progress}%</strong>
          </div>

          <div className="mg-loan-detail-information">
            <div>
              <span>Loan start date</span>
              <strong>{formatLoanDate(loan.startDate)}</strong>
            </div>

            <div>
              <span>Loan maturity date</span>
              <strong>{formatLoanDate(loan.maturityDate)}</strong>
            </div>

            <div>
              <span>Next repayment</span>
              <strong>{formatLoanDate(loan.nextPaymentDate)}</strong>
            </div>

            <div>
              <span>Loan duration</span>
              <strong>{loan.duration} months</strong>
            </div>
          </div>
        </section>

        <section className="mg-loan-detail-panel">
          <div className="mg-loan-panel-heading">
            <div>
              <h2>Repayment schedule</h2>
              <p>Your recorded repayment history.</p>
            </div>
            <Receipt size={20} />
          </div>

          {loan.repayments.length > 0 ? (
            <div className="mg-loan-repayment-list">
              {loan.repayments.map((payment) => (
                <div
                  className="mg-loan-repayment-item"
                  key={payment.id}
                >
                  <div className="mg-loan-repayment-icon">
                    {payment.status === "Paid" ? (
                      <CircleCheck size={19} />
                    ) : (
                      <Clock3 size={19} />
                    )}
                  </div>

                  <div className="mg-loan-repayment-info">
                    <strong>
                      {formatLoanCurrency(payment.amount)}
                    </strong>
                    <span>{formatLoanDate(payment.date)}</span>
                  </div>

                  <span
                    className={`mg-loan-status ${
                      payment.status === "Paid" ? "completed" : "pending"
                    }`}
                  >
                    {payment.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="mg-loan-no-payments">
              <CalendarDays size={25} />
              <p>
                Your repayment schedule will become available after
                disbursement.
              </p>
            </div>
          )}
        </section>
      </div>

      {loan.status === "Active" && (
        <div className="mg-loan-payment-notice">
          <CalendarDays size={20} />
          <div>
            <strong>Upcoming repayment</strong>
            <p>
              Your next scheduled repayment is{" "}
              {formatLoanDate(loan.nextPaymentDate)}.
            </p>
          </div>
        </div>
      )}

      {loan.status === "Pending Disbursement" && (
        <div className="mg-loan-payment-notice">
          <Clock3 size={20} />
          <div>
            <strong>Awaiting disbursement</strong>
            <p>
              Your loan has been approved but has not yet been
              disbursed. Your repayment schedule will be available
              once disbursement is completed.
            </p>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default LoanDetails;

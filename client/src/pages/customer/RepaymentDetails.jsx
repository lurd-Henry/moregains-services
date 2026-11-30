import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Receipt,
  CircleCheck,
  Clock3,
  AlertCircle,
  Wallet,
  CalendarDays,
} from "lucide-react";

import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import {
  repayments,
  formatRepaymentCurrency,
  formatRepaymentDate,
} from "../../data/repayments";

function RepaymentDetails() {
  const { id } = useParams();

  const payment = repayments.find((item) => item.id === id);

  if (!payment) {
    return (
      <DashboardLayout role="customer" activePage="Repayments">
        <div className="mg-repayment-empty">
          <Receipt size={32} />
          <h2>Transaction not found</h2>
          <p>We couldn't find this repayment record.</p>
          <Link to="/dashboard/repayments">
            Return to Repayments
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const statusConfig = {
    Successful: {
      icon: <CircleCheck size={22} />,
      className: "success",
      message: "This payment was successfully recorded.",
    },
    Pending: {
      icon: <Clock3 size={22} />,
      className: "pending",
      message: "This payment is awaiting confirmation.",
    },
    Failed: {
      icon: <AlertCircle size={22} />,
      className: "failed",
      message: "This payment was not successful.",
    },
  };

  const status = statusConfig[payment.status];

  const handlePrint = () => window.print();

  return (
    <DashboardLayout role="customer" activePage="Repayments">
      <Link
        to="/dashboard/repayments"
        className="mg-repayment-back"
      >
        <ArrowLeft size={17} />
        Back to Repayments
      </Link>

      <div className="mg-page-heading">
        <div>
          <span className="mg-eyebrow">TRANSACTION RECORD</span>
          <h1>Payment details</h1>
          <p>Reference: {payment.id}</p>
        </div>

        <button
          className="mg-repayment-print-button"
          onClick={handlePrint}
        >
          <Receipt size={17} />
          Print receipt
        </button>
      </div>

      <section className="mg-receipt-card">
        <div className="mg-receipt-brand">
          <div className="mg-receipt-logo">M</div>
          <strong>MOREGAINS SERVICES</strong>
        </div>

        <div className={`mg-receipt-status ${status.className}`}>
          {status.icon}
          <div>
            <strong>{payment.status}</strong>
            <span>{status.message}</span>
          </div>
        </div>

        <div className="mg-receipt-amount">
          <span>Payment amount</span>
          <h2>{formatRepaymentCurrency(payment.amount)}</h2>
        </div>

        <div className="mg-receipt-divider" />

        <div className="mg-receipt-information">
          <div>
            <span>Transaction reference</span>
            <strong>{payment.reference}</strong>
          </div>

          <div>
            <span>Transaction ID</span>
            <strong>{payment.id}</strong>
          </div>

          <div>
            <span>Loan name</span>
            <strong>{payment.loanName}</strong>
          </div>

          <div>
            <span>Loan reference</span>
            <strong>{payment.loanId}</strong>
          </div>

          <div>
            <span>Payment date</span>
            <strong>{formatRepaymentDate(payment.date)}</strong>
          </div>

          <div>
            <span>Payment method</span>
            <strong>{payment.paymentMethod}</strong>
          </div>
        </div>

        <div className="mg-receipt-footer">
          <Wallet size={19} />
          <p>
            This is a demonstration receipt generated from sample
            transaction data. It is not proof of an actual payment.
          </p>
        </div>
      </section>
    </DashboardLayout>
  );
}

export default RepaymentDetails;

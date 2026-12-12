import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Receipt,
  CircleCheck,
  Clock3,
  AlertCircle,
  Wallet,
  CalendarDays,
  ExternalLink,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout.jsx";
import api from "../../services/api";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const formatDate = (date) => {
  if (!date) return "Not available";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Not available";

  return parsed.toLocaleString("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  error.response?.data?.error ||
  error.message ||
  "Unable to load this repayment.";

function RepaymentDetails() {
  const { id } = useParams();

  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadPayment = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get(
          `/api/repayments/my-repayments/${id}`
        );

        const repayment =
          response.data?.repayment ||
          response.data?.data?.repayment ||
          response.data?.data ||
          null;

        if (isMounted) {
          setPayment(repayment);
        }
      } catch (err) {
        if (isMounted) {
          setError(getErrorMessage(err));
          setPayment(null);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadPayment();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handlePrint = () => window.print();

  const statusConfig = {
    confirmed: {
      icon: <CircleCheck size={22} />,
      className: "success",
      label: "Confirmed",
      message: "This repayment has been verified and recorded.",
    },
    pending: {
      icon: <Clock3 size={22} />,
      className: "pending",
      label: "Pending",
      message: "This repayment is awaiting verification.",
    },
    rejected: {
      icon: <AlertCircle size={22} />,
      className: "failed",
      label: "Rejected",
      message: "This repayment was not approved.",
    },
  };

  const status = payment
    ? statusConfig[String(payment.status || "").toLowerCase()]
    : null;

  return (
    <DashboardLayout role="customer" activePage="Repayments">
      <Link
        to="/dashboard/repayments"
        className="mg-repayment-back"
      >
        <ArrowLeft size={17} />
        Back to Repayments
      </Link>

      {loading ? (
        <div className="mg-repayment-empty">
          Loading repayment details...
        </div>
      ) : error || !payment ? (
        <div className="mg-repayment-empty">
          <Receipt size={32} />
          <h2>Transaction not found</h2>
          <p>{error || "We couldn't find this repayment record."}</p>
          <Link to="/dashboard/repayments">
            Return to Repayments
          </Link>
        </div>
      ) : (
        <>
          <div className="mg-page-heading">
            <div>
              <span className="mg-eyebrow">TRANSACTION RECORD</span>
              <h1>Payment details</h1>
              <p>Transaction ID: {payment.id}</p>
            </div>

            <button
              type="button"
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

            <div
              className={`mg-receipt-status ${
                status?.className || "pending"
              }`}
            >
              {status?.icon || <Clock3 size={22} />}
              <div>
                <strong>{status?.label || payment.status}</strong>
                <span>
                  {status?.message || "Repayment status information."}
                </span>
              </div>
            </div>

            <div className="mg-receipt-amount">
              <span>Payment amount</span>
              <h2>{formatCurrency(payment.amount)}</h2>
            </div>

            <div className="mg-receipt-divider" />

            <div className="mg-receipt-information">
              <div>
                <span>Bank transaction reference</span>
                <strong>
                  {payment.transaction_reference || "Not provided"}
                </strong>
              </div>

              <div>
                <span>Transaction ID</span>
                <strong>{payment.id}</strong>
              </div>

              <div>
                <span>Loan reference</span>
                <strong>
                  {payment.loan_number || payment.loan_id || "Not available"}
                </strong>
              </div>

              <div>
                <span>Submission date</span>
                <strong>
                  {formatDate(payment.submitted_at || payment.created_at)}
                </strong>
              </div>

              <div>
                <span>Payment method</span>
                <strong>
                  {String(payment.payment_method || "Not available")
                    .replaceAll("_", " ")
                    .replace(/\b\w/g, (letter) => letter.toUpperCase())}
                </strong>
              </div>

              <div>
                <span>Last updated</span>
                <strong>{formatDate(payment.updated_at)}</strong>
              </div>
            </div>

            {payment.rejection_reason && (
              <div className="mg-repayment-rejection">
                <strong>Reason for rejection</strong>
                <p>{payment.rejection_reason}</p>
              </div>
            )}

            <div className="mg-receipt-divider" />

            <div className="mg-repayment-receipt-link">
              <div>
                <strong>Uploaded payment receipt</strong>
                <p>
                  {payment.receipt_url
                    ? "Your submitted receipt is available below."
                    : "No receipt link is available for this transaction."}
                </p>
              </div>

              {payment.receipt_url && (
                <a
                  href={payment.receipt_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mg-repayment-view"
                >
                  View receipt <ExternalLink size={15} />
                </a>
              )}
            </div>

            <div className="mg-receipt-footer">
              <Wallet size={19} />
              <p>
                {String(payment.status).toLowerCase() === "confirmed"
                  ? "This record confirms that Moregains has verified and recorded this repayment."
                  : "This is a repayment submission record. It is not confirmation that the payment has been verified."}
              </p>
            </div>
          </section>
        </>
      )}
    </DashboardLayout>
  );
}

export default RepaymentDetails;

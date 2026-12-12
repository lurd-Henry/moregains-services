import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Wallet,
  TrendingUp,
  CalendarDays,
  Search,
  ChevronRight,
  CircleCheck,
  Clock3,
  AlertCircle,
  Receipt,
  CreditCard,
  Upload,
  Send,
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

  return parsed.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getStatusLabel = (status) => {
  const labels = {
    confirmed: "Confirmed",
    pending: "Pending",
    rejected: "Rejected",
  };

  return labels[String(status || "").toLowerCase()] || status || "Unknown";
};

const getStatusClass = (status) => {
  const normalized = String(status || "").toLowerCase();

  if (normalized === "confirmed") return "success";
  if (normalized === "pending") return "pending";

  return "failed";
};

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  error.response?.data?.error ||
  error.message ||
  "Something went wrong. Please try again.";

function Repayments() {
  const [repayments, setRepayments] = useState([]);
  const [loans, setLoans] = useState([]);

  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    loan_id: "",
    amount: "",
    transaction_reference: "",
    receipt: null,
  });

  const [receiptName, setReceiptName] = useState("");

  const loadRepaymentData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [repaymentResponse, loanResponse] = await Promise.all([
        api.get("/api/repayments/my-repayments"),
        api.get("/api/loans/my-loans"),
      ]);

      const repaymentData =
        repaymentResponse.data?.repayments ||
        repaymentResponse.data?.data?.repayments ||
        [];

      const loanData =
        loanResponse.data?.loans ||
        loanResponse.data?.data?.loans ||
        [];

      setRepayments(Array.isArray(repaymentData) ? repaymentData : []);
      setLoans(Array.isArray(loanData) ? loanData : []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRepaymentData();
  }, [loadRepaymentData]);

  const activeLoans = useMemo(
    () =>
      loans.filter((loan) =>
        ["active", "overdue"].includes(
          String(loan.status || "").toLowerCase()
        )
      ),
    [loans]
  );

  const totalPaid = repayments
    .filter(
      (payment) =>
        String(payment.status || "").toLowerCase() === "confirmed"
    )
    .reduce(
      (total, payment) => total + Number(payment.amount || 0),
      0
    );

  const outstanding = activeLoans.reduce(
    (total, loan) =>
      total + Number(loan.outstanding_balance ?? loan.outstandingBalance ?? 0),
    0
  );

  const upcomingLoans = activeLoans
    .filter((loan) => loan.repayment_due_date)
    .sort(
      (a, b) =>
        new Date(a.repayment_due_date) - new Date(b.repayment_due_date)
    );

  const nextLoan = upcomingLoans[0];

  const filteredRepayments = useMemo(() => {
    const query = search.toLowerCase();

    return repayments.filter((payment) => {
      const status = String(payment.status || "").toLowerCase();

      const matchesFilter =
        filter === "All" ||
        (filter === "Confirmed" && status === "confirmed") ||
        (filter === "Pending" && status === "pending") ||
        (filter === "Rejected" && status === "rejected");

      const searchableText = [
        payment.id,
        payment.transaction_reference,
        payment.loan_number,
        payment.loan_name,
        payment.loan_id,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return matchesFilter && searchableText.includes(query);
    });
  }, [repayments, filter, search]);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    setError("");
    setSuccess("");

    if (!file) {
      setForm((previous) => ({ ...previous, receipt: null }));
      setReceiptName("");
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "application/pdf",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Upload a JPG, PNG, WebP or PDF receipt.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Your receipt must not exceed 5 MB.");
      event.target.value = "";
      return;
    }

    setForm((previous) => ({ ...previous, receipt: file }));
    setReceiptName(file.name);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.loan_id) {
      setError("Please select the loan you are repaying.");
      return;
    }

    const amount = Number(form.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Enter a valid repayment amount.");
      return;
    }

    if (!form.transaction_reference.trim()) {
      setError("Enter your bank transaction reference.");
      return;
    }

    if (!form.receipt) {
      setError("Please upload your payment receipt.");
      return;
    }

    const selectedLoan = activeLoans.find(
      (loan) => String(loan.id) === String(form.loan_id)
    );

    const balance = Number(
      selectedLoan?.outstanding_balance ??
        selectedLoan?.outstandingBalance ??
        0
    );

    if (balance > 0 && amount > balance) {
      setError("Your repayment cannot exceed the outstanding loan balance.");
      return;
    }

    const formData = new FormData();

    formData.append("loan_id", form.loan_id);
    formData.append("amount", String(amount));
    formData.append("payment_method", "bank_transfer");
    formData.append(
      "transaction_reference",
      form.transaction_reference.trim()
    );
    formData.append("receipt", form.receipt);

    setSubmitting(true);

    try {
      await api.post("/api/repayments/submit", formData);

      setSuccess(
        "Your repayment has been submitted and is awaiting verification."
      );

      setForm({
        loan_id: "",
        amount: "",
        transaction_reference: "",
        receipt: null,
      });

      setReceiptName("");

      const fileInput = document.getElementById("repayment-receipt");

      if (fileInput) fileInput.value = "";

      await loadRepaymentData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout role="customer" activePage="Repayments">
      <div className="mg-page-heading">
        <div>
          <span className="mg-eyebrow">PAYMENT CENTRE</span>
          <h1>Repayments</h1>
          <p>Submit repayments and keep track of your payment history.</p>
        </div>
      </div>

      {error && (
        <div className="register-message" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="mg-repayment-success-message" role="status">
          <CircleCheck size={18} />
          {success}
        </div>
      )}

      <section className="mg-repayment-summary">
        <div className="mg-repayment-summary-card">
          <div className="mg-repayment-icon">
            <TrendingUp size={20} />
          </div>
          <span>Total successfully repaid</span>
          <h2>{formatCurrency(totalPaid)}</h2>
          <small>Confirmed repayments</small>
        </div>

        <div className="mg-repayment-summary-card">
          <div className="mg-repayment-icon">
            <Wallet size={20} />
          </div>
          <span>Outstanding balance</span>
          <h2>{formatCurrency(outstanding)}</h2>
          <small>Across active and overdue loans</small>
        </div>

        <div className="mg-repayment-summary-card">
          <div className="mg-repayment-icon">
            <CalendarDays size={20} />
          </div>
          <span>Next repayment due</span>
          <h2>
            {nextLoan
              ? formatDate(nextLoan.repayment_due_date)
              : "—"}
          </h2>
          <small>
            {nextLoan
              ? nextLoan.loan_number || "Active loan"
              : "No upcoming due date recorded"}
          </small>
        </div>
      </section>

      <section className="mg-upcoming-payment-section">
        <div className="mg-repayment-section-heading">
          <div>
            <h2>Your active loans</h2>
            <p>View the loans currently requiring repayment.</p>
          </div>
        </div>

        {loading ? (
          <div className="mg-repayment-empty">Loading your loans...</div>
        ) : activeLoans.length ? (
          activeLoans.map((loan) => (
            <div className="mg-upcoming-payment-card" key={loan.id}>
              <div className="mg-upcoming-payment-icon">
                <CalendarDays size={21} />
              </div>

              <div className="mg-upcoming-payment-info">
                <strong>{loan.loan_number || "Loan account"}</strong>
                <span>
                  Due{" "}
                  {formatDate(loan.repayment_due_date)}
                </span>
              </div>

              <div className="mg-upcoming-payment-amount">
                <strong>
                  {formatCurrency(
                    loan.outstanding_balance ?? loan.outstandingBalance
                  )}
                </strong>
                <span>{getStatusLabel(loan.status)}</span>
              </div>

              <Link
                to={`/dashboard/loans/${loan.id}`}
                className="mg-upcoming-view"
                aria-label="View loan"
              >
                <ChevronRight size={19} />
              </Link>
            </div>
          ))
        ) : (
          <div className="mg-repayment-empty">
            You don't have any active or overdue loans.
          </div>
        )}
      </section>

      <section className="mg-repayment-history-section">
        <div className="mg-repayment-section-heading">
          <div>
            <h2>Submit a repayment</h2>
            <p>
              Transfer your payment to the designated business account, then
              submit the transaction details below.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mg-repayment-form">
          <div className="mg-repayment-form-field">
            <label htmlFor="repayment-loan">Select loan</label>
            <select
              id="repayment-loan"
              value={form.loan_id}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  loan_id: event.target.value,
                }))
              }
              required
            >
              <option value="">Choose a loan</option>

              {activeLoans.map((loan) => (
                <option key={loan.id} value={loan.id}>
                  {loan.loan_number || "Loan"} — Outstanding:{" "}
                  {formatCurrency(
                    loan.outstanding_balance ?? loan.outstandingBalance
                  )}
                </option>
              ))}
            </select>
          </div>

          <div className="mg-repayment-form-field">
            <label htmlFor="repayment-amount">Amount paid (₦)</label>
            <input
              id="repayment-amount"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Enter amount"
              value={form.amount}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  amount: event.target.value,
                }))
              }
              required
            />
          </div>

          <div className="mg-repayment-form-field">
            <label htmlFor="repayment-reference">
              Bank transaction reference
            </label>
            <input
              id="repayment-reference"
              type="text"
              placeholder="Enter your transfer reference"
              value={form.transaction_reference}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  transaction_reference: event.target.value,
                }))
              }
              required
            />
          </div>

          <div className="mg-repayment-form-field">
            <label htmlFor="repayment-receipt">Payment receipt</label>

            <label
              htmlFor="repayment-receipt"
              className="mg-repayment-upload"
            >
              <Upload size={20} />
              <span>
                {receiptName || "Choose your payment receipt"}
              </span>
            </label>

            <input
              id="repayment-receipt"
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.pdf"
              onChange={handleFileChange}
              required
              style={{ display: "none" }}
            />

            <small>JPG, PNG, WebP or PDF. Maximum file size: 5 MB.</small>
          </div>

          <div className="mg-repayment-payment-method">
            <CreditCard size={19} />
            <div>
              <strong>Payment method: Bank transfer</strong>
              <span>
                Your submission will remain pending until verified by
                Moregains.
              </span>
            </div>
          </div>

          <button
            type="submit"
            className="register-submit"
            disabled={submitting || activeLoans.length === 0}
          >
            {submitting ? "Submitting..." : "Submit repayment"}
            <Send size={17} />
          </button>
        </form>
      </section>

      <section className="mg-repayment-history-section">
        <div className="mg-repayment-section-heading">
          <div>
            <h2>Payment history</h2>
            <p>Review your submitted repayment transactions.</p>
          </div>

          <div className="mg-repayment-search">
            <Search size={17} />
            <input
              type="search"
              placeholder="Search transactions..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        <div className="mg-repayment-filters">
          {["All", "Confirmed", "Pending", "Rejected"].map((item) => (
            <button
              type="button"
              key={item}
              className={filter === item ? "selected" : ""}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="mg-repayment-table-wrapper">
          <table className="mg-repayment-table">
            <thead>
              <tr>
                <th>Transaction</th>
                <th>Loan</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="mg-repayment-no-results">
                    Loading repayment history...
                  </td>
                </tr>
              ) : filteredRepayments.length ? (
                filteredRepayments.map((payment) => (
                  <tr key={payment.id}>
                    <td>
                      <strong>{payment.id}</strong>
                      <small>
                        {payment.transaction_reference || "No reference"}
                      </small>
                    </td>

                    <td>
                      {payment.loan_number ||
                        payment.loan_name ||
                        payment.loan_id ||
                        "Loan"}
                    </td>

                    <td>{formatDate(payment.submitted_at || payment.created_at)}</td>

                    <td>
                      <strong>{formatCurrency(payment.amount)}</strong>
                    </td>

                    <td>
                      {String(payment.payment_method || "")
                        .replaceAll("_", " ")
                        .replace(/\b\w/g, (letter) => letter.toUpperCase())}
                    </td>

                    <td>
                      <span
                        className={`mg-repayment-status ${getStatusClass(
                          payment.status
                        )}`}
                      >
                        {getStatusLabel(payment.status)}
                      </span>
                    </td>

                    <td>
                      <Link
                        to={`/dashboard/repayments/${payment.id}`}
                        className="mg-repayment-view"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="mg-repayment-no-results">
                    No matching repayment transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="mg-repayment-security-note">
        <Receipt size={20} />
        <div>
          <strong>Repayment verification</strong>
          <p>
            Submitting a repayment does not automatically clear your loan
            balance. Your payment and receipt will be reviewed by the
            Moregains finance team before the repayment is confirmed.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Repayments;

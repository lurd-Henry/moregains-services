import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  Wallet,
  TrendingUp,
  CalendarDays,
  CircleCheck,
  Clock3,
  Search,
  ChevronRight,
  HandCoins,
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
  };

  return statuses[status?.toLowerCase()] || status || "Unknown";
};

function Loans() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeFilter, setActiveFilter] = useState("All");
  const [search, setSearch] = useState("");

  const fetchLoans = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/loans/my-loans");

      setLoans(response.data.loans || []);
    } catch (err) {
      console.error("Failed to fetch customer loans:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load your loans. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoans();
  }, []);

  const activeLoans = loans.filter(
    (loan) => ["active", "overdue"].includes(
      loan.status?.toLowerCase()
    )
  );

  const totalBorrowed = activeLoans.reduce(
    (total, loan) =>
      total + Number(loan.principal_amount || 0),
    0
  );

  const totalOutstanding = activeLoans.reduce(
    (total, loan) =>
      total + Number(loan.outstanding_balance || 0),
    0
  );

  const nextLoan = activeLoans
    .filter((loan) => loan.repayment_due_date)
    .sort(
      (a, b) =>
        new Date(a.repayment_due_date) -
        new Date(b.repayment_due_date)
    )[0];

  const filters = [
    "All",
    "Active",
    "Overdue",
    "Completed",
    "Pending Disbursement",
  ];

  const filteredLoans = useMemo(() => {
    return loans.filter((loan) => {
      const status = getDisplayStatus(loan.status);

      const matchesFilter =
        activeFilter === "All" ||
        status === activeFilter;

      const matchesSearch = [
        loan.loan_number,
        loan.application_number,
        loan.loan_purpose,
      ]
        .filter(Boolean)
        .some((value) =>
          String(value)
            .toLowerCase()
            .includes(search.toLowerCase())
        );

      return matchesFilter && matchesSearch;
    });
  }, [loans, activeFilter, search]);

  const getStatusClass = (status) => {
    const normalized = status?.toLowerCase();

    if (normalized === "active") return "active";

    if (normalized === "completed") return "completed";

    if (normalized === "overdue" || normalized === "defaulted") {
      return "overdue";
    }

    return "pending";
  };

  const getDuration = (loan) => {
    return (
      loan.approved_duration ||
      loan.requested_duration ||
      null
    );
  };

  const getProgress = (loan) => {
    const principal = Number(loan.principal_amount || 0);
    const paid = Number(loan.amount_paid || 0);

    if (loan.status?.toLowerCase() === "completed") {
      return 100;
    }

    if (principal <= 0) return 0;

    return Math.min(
      100,
      Math.max(0, Math.round((paid / principal) * 100))
    );
  };

  return (
    <DashboardLayout role="customer" activePage="Loans">
      <div className="mg-page-heading">
        <div>
          <span className="mg-eyebrow">
            FINANCIAL OVERVIEW
          </span>

          <h1>My Loans</h1>

          <p>
            Keep track of your loans and repayment progress.
          </p>
        </div>

        <Link
          to="/dashboard/applications"
          className="mg-loans-apply-button"
        >
          <HandCoins size={18} />
          Apply for a loan
        </Link>
      </div>

      <section className="mg-loan-summary-grid">
        <div className="mg-loan-summary-card">
          <div className="mg-loan-summary-icon">
            <Wallet size={20} />
          </div>

          <span>Total borrowed</span>

          <h2>{formatLoanCurrency(totalBorrowed)}</h2>

          <small>Across active and overdue loans</small>
        </div>

        <div className="mg-loan-summary-card">
          <div className="mg-loan-summary-icon">
            <TrendingUp size={20} />
          </div>

          <span>Outstanding balance</span>

          <h2>{formatLoanCurrency(totalOutstanding)}</h2>

          <small>Amount remaining to repay</small>
        </div>

        <div className="mg-loan-summary-card">
          <div className="mg-loan-summary-icon">
            <CalendarDays size={20} />
          </div>

          <span>Next repayment due</span>

          <h2>
            {nextLoan
              ? formatLoanDate(nextLoan.repayment_due_date)
              : "—"}
          </h2>

          <small>
            {nextLoan
              ? `Outstanding: ${formatLoanCurrency(
                  nextLoan.outstanding_balance
                )}`
              : "No upcoming repayment date"}
          </small>
        </div>
      </section>

      <section className="mg-loans-section">
        <div className="mg-loans-section-heading">
          <div>
            <h2>Loan history</h2>

            <p>
              View and manage all your loan records.
            </p>
          </div>

          <div className="mg-loans-search">
            <Search size={17} />

            <input
              type="search"
              placeholder="Search loans..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="mg-loan-filters">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              className={
                activeFilter === filter ? "selected" : ""
              }
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        <div className="mg-loan-list">
          {loading ? (
            <div className="mg-loan-empty">
              <RefreshCw size={28} />
              <h3>Loading your loans...</h3>
              <p>Please wait while we retrieve your records.</p>
            </div>
          ) : error ? (
            <div className="mg-loan-empty">
              <AlertCircle size={30} />

              <h3>Unable to load loans</h3>

              <p>{error}</p>

              <button
                type="button"
                onClick={fetchLoans}
              >
                Try again
              </button>
            </div>
          ) : filteredLoans.length > 0 ? (
            filteredLoans.map((loan) => {
              const status = getDisplayStatus(loan.status);
              const progress = getProgress(loan);
              const duration = getDuration(loan);

              return (
                <Link
                  to={`/dashboard/loans/${loan.id}`}
                  className="mg-loan-card"
                  key={loan.id}
                >
                  <div className="mg-loan-card-top">
                    <div className="mg-loan-card-icon">
                      <Wallet size={21} />
                    </div>

                    <div className="mg-loan-card-title">
                      <h3>
                        {loan.loan_number || "Loan"}
                      </h3>

                      <span>
                        {loan.application_number ||
                          "Application reference unavailable"}
                      </span>
                    </div>

                    <span
                      className={`mg-loan-status ${getStatusClass(
                        loan.status
                      )}`}
                    >
                      {status}
                    </span>
                  </div>

                  <div className="mg-loan-card-amounts">
                    <div>
                      <span>Loan amount</span>

                      <strong>
                        {formatLoanCurrency(
                          loan.principal_amount
                        )}
                      </strong>
                    </div>

                    <div>
                      <span>Outstanding</span>

                      <strong>
                        {formatLoanCurrency(
                          loan.outstanding_balance
                        )}
                      </strong>
                    </div>

                    <div>
                      <span>Duration</span>

                      <strong>
                        {duration
                          ? `${duration} months`
                          : "Not available"}
                      </strong>
                    </div>
                  </div>

                  <div className="mg-loan-progress-area">
                    <div className="mg-loan-progress-label">
                      <span>Repayment progress</span>

                      <strong>{progress}%</strong>
                    </div>

                    <div className="mg-loan-progress-track">
                      <div
                        style={{
                          width: `${progress}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="mg-loan-card-bottom">
                    <span>
                      {status === "Completed" ? (
                        <>
                          <CircleCheck size={15} />
                          Loan fully repaid
                        </>
                      ) : loan.repayment_due_date ? (
                        <>
                          <Clock3 size={15} />
                          Repayment due:{" "}
                          {formatLoanDate(
                            loan.repayment_due_date
                          )}
                        </>
                      ) : (
                        <>
                          <Clock3 size={15} />
                          Repayment date unavailable
                        </>
                      )}
                    </span>

                    <span className="mg-loan-view">
                      View details
                      <ChevronRight size={16} />
                    </span>
                  </div>
                </Link>
              );
            })
          ) : (
            <div className="mg-loan-empty">
              <Wallet size={30} />

              <h3>
                {loans.length === 0
                  ? "No loans yet"
                  : "No loans found"}
              </h3>

              <p>
                {loans.length === 0
                  ? "Your approved and disbursed loans will appear here."
                  : "Try another search or select a different filter."}
              </p>

              {loans.length === 0 && (
                <Link to="/dashboard/applications">
                  View applications
                </Link>
              )}
            </div>
          )}
        </div>
      </section>
    </DashboardLayout>
  );
}

export default Loans;

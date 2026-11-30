import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Wallet,
  TrendingUp,
  CalendarDays,
  CircleCheck,
  Clock3,
  ArrowUpRight,
  Search,
  ChevronRight,
  HandCoins,
} from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import { loans, formatLoanCurrency, formatLoanDate } from "../../data/loans";

function Loans() {
  const [activeFilter, setActiveFilter] = useState("All");
  const [search, setSearch] = useState("");

  const activeLoans = loans.filter((loan) => loan.status === "Active");

  const totalBorrowed = activeLoans.reduce(
    (total, loan) => total + loan.amount,
    0
  );

  const totalOutstanding = activeLoans.reduce(
    (total, loan) => total + loan.outstandingBalance,
    0
  );

  const nextLoan = activeLoans
    .filter((loan) => loan.nextPaymentDate)
    .sort(
      (a, b) =>
        new Date(a.nextPaymentDate) - new Date(b.nextPaymentDate)
    )[0];

  const filters = ["All", "Active", "Completed", "Pending Disbursement"];

  const filteredLoans = useMemo(() => {
    return loans.filter((loan) => {
      const matchesFilter =
        activeFilter === "All" || loan.status === activeFilter;

      const matchesSearch =
        loan.name.toLowerCase().includes(search.toLowerCase()) ||
        loan.id.toLowerCase().includes(search.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, search]);

  const getStatusClass = (status) => {
    if (status === "Active") return "active";
    if (status === "Completed") return "completed";
    return "pending";
  };

  return (
    <DashboardLayout role="customer" activePage="Loans">
      <div className="mg-page-heading">
        <div>
          <span className="mg-eyebrow">FINANCIAL OVERVIEW</span>
          <h1>My Loans</h1>
          <p>Keep track of your loans and repayment progress.</p>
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
          <small>Across active loans</small>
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
          <span>Next repayment</span>
          <h2>
            {nextLoan
              ? formatLoanCurrency(nextLoan.monthlyRepayment)
              : "₦0"}
          </h2>
          <small>
            {nextLoan
              ? formatLoanDate(nextLoan.nextPaymentDate)
              : "No upcoming repayment"}
          </small>
        </div>
      </section>

      <section className="mg-loans-section">
        <div className="mg-loans-section-heading">
          <div>
            <h2>Loan history</h2>
            <p>View and manage all your loan records.</p>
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
              className={activeFilter === filter ? "selected" : ""}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        <div className="mg-loan-list">
          {filteredLoans.length > 0 ? (
            filteredLoans.map((loan) => (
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
                    <h3>{loan.name}</h3>
                    <span>{loan.id}</span>
                  </div>

                  <span
                    className={`mg-loan-status ${getStatusClass(
                      loan.status
                    )}`}
                  >
                    {loan.status}
                  </span>
                </div>

                <div className="mg-loan-card-amounts">
                  <div>
                    <span>Loan amount</span>
                    <strong>{formatLoanCurrency(loan.amount)}</strong>
                  </div>

                  <div>
                    <span>Outstanding</span>
                    <strong>
                      {formatLoanCurrency(loan.outstandingBalance)}
                    </strong>
                  </div>

                  <div>
                    <span>Duration</span>
                    <strong>{loan.duration} months</strong>
                  </div>
                </div>

                <div className="mg-loan-progress-area">
                  <div className="mg-loan-progress-label">
                    <span>Repayment progress</span>
                    <strong>{loan.progress}%</strong>
                  </div>

                  <div className="mg-loan-progress-track">
                    <div
                      style={{ width: `${loan.progress}%` }}
                    />
                  </div>
                </div>

                <div className="mg-loan-card-bottom">
                  <span>
                    {loan.status === "Active" ? (
                      <>
                        <Clock3 size={15} />
                        Next payment:{" "}
                        {formatLoanDate(loan.nextPaymentDate)}
                      </>
                    ) : loan.status === "Completed" ? (
                      <>
                        <CircleCheck size={15} />
                        Loan fully repaid
                      </>
                    ) : (
                      <>
                        <Clock3 size={15} />
                        Awaiting disbursement
                      </>
                    )}
                  </span>

                  <span className="mg-loan-view">
                    View details <ChevronRight size={16} />
                  </span>
                </div>
              </Link>
            ))
          ) : (
            <div className="mg-loan-empty">
              <Wallet size={30} />
              <h3>No loans found</h3>
              <p>Try another search or select a different filter.</p>
            </div>
          )}
        </div>
      </section>
    </DashboardLayout>
  );
}

export default Loans;

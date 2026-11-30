import { useMemo, useState } from "react";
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
} from "lucide-react";

import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import { loans } from "../../data/loans";
import {
  repayments,
  upcomingRepayments,
  formatRepaymentCurrency,
  formatRepaymentDate,
} from "../../data/repayments";

function Repayments() {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  const totalPaid = repayments
    .filter((payment) => payment.status === "Successful")
    .reduce((total, payment) => total + payment.amount, 0);

  const outstanding = loans
    .filter((loan) => loan.status === "Active")
    .reduce((total, loan) => total + loan.outstandingBalance, 0);

  const nextPayment = upcomingRepayments[0];

  const filteredRepayments = useMemo(() => {
    return repayments.filter((payment) => {
      const matchesFilter =
        filter === "All" || payment.status === filter;

      const matchesSearch =
        payment.id.toLowerCase().includes(search.toLowerCase()) ||
        payment.loanName.toLowerCase().includes(search.toLowerCase()) ||
        payment.reference.toLowerCase().includes(search.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [filter, search]);

  const getStatusClass = (status) => {
    if (status === "Successful") return "success";
    if (status === "Pending") return "pending";
    return "failed";
  };

  return (
    <DashboardLayout role="customer" activePage="Repayments">
      <div className="mg-page-heading">
        <div>
          <span className="mg-eyebrow">PAYMENT CENTRE</span>
          <h1>Repayments</h1>
          <p>Manage your repayments and keep track of your payments.</p>
        </div>
      </div>

      <section className="mg-repayment-summary">
        <div className="mg-repayment-summary-card">
          <div className="mg-repayment-icon">
            <TrendingUp size={20} />
          </div>
          <span>Total successfully repaid</span>
          <h2>{formatRepaymentCurrency(totalPaid)}</h2>
          <small>Recorded successful payments</small>
        </div>

        <div className="mg-repayment-summary-card">
          <div className="mg-repayment-icon">
            <Wallet size={20} />
          </div>
          <span>Outstanding balance</span>
          <h2>{formatRepaymentCurrency(outstanding)}</h2>
          <small>Across active loans</small>
        </div>

        <div className="mg-repayment-summary-card">
          <div className="mg-repayment-icon">
            <CalendarDays size={20} />
          </div>
          <span>Next repayment</span>
          <h2>
            {nextPayment
              ? formatRepaymentCurrency(nextPayment.amount)
              : "₦0"}
          </h2>
          <small>
            {nextPayment
              ? formatRepaymentDate(nextPayment.dueDate)
              : "No upcoming payment"}
          </small>
        </div>
      </section>

      <section className="mg-upcoming-payment-section">
        <div className="mg-repayment-section-heading">
          <div>
            <h2>Upcoming repayments</h2>
            <p>Payments scheduled for your active loans.</p>
          </div>
        </div>

        {upcomingRepayments.length ? (
          upcomingRepayments.map((payment) => (
            <div className="mg-upcoming-payment-card" key={payment.id}>
              <div className="mg-upcoming-payment-icon">
                <CalendarDays size={21} />
              </div>

              <div className="mg-upcoming-payment-info">
                <strong>{payment.loanName}</strong>
                <span>
                  Due {formatRepaymentDate(payment.dueDate)}
                </span>
              </div>

              <div className="mg-upcoming-payment-amount">
                <strong>
                  {formatRepaymentCurrency(payment.amount)}
                </strong>
                <span>{payment.status}</span>
              </div>

              <Link
                to={`/dashboard/loans/${payment.loanId}`}
                className="mg-upcoming-view"
                aria-label="View loan"
              >
                <ChevronRight size={19} />
              </Link>
            </div>
          ))
        ) : (
          <div className="mg-repayment-empty">
            No upcoming repayments.
          </div>
        )}
      </section>

      <section className="mg-repayment-history-section">
        <div className="mg-repayment-section-heading">
          <div>
            <h2>Payment history</h2>
            <p>Review your recorded repayment transactions.</p>
          </div>

          <div className="mg-repayment-search">
            <Search size={17} />
            <input
              type="search"
              placeholder="Search transactions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="mg-repayment-filters">
          {["All", "Successful", "Pending", "Failed"].map((item) => (
            <button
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
              {filteredRepayments.map((payment) => (
                <tr key={payment.id}>
                  <td>
                    <strong>{payment.id}</strong>
                    <small>{payment.reference}</small>
                  </td>
                  <td>{payment.loanName}</td>
                  <td>{formatRepaymentDate(payment.date)}</td>
                  <td>
                    <strong>
                      {formatRepaymentCurrency(payment.amount)}
                    </strong>
                  </td>
                  <td>{payment.paymentMethod}</td>
                  <td>
                    <span
                      className={`mg-repayment-status ${getStatusClass(
                        payment.status
                      )}`}
                    >
                      {payment.status}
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
              ))}

              {!filteredRepayments.length && (
                <tr>
                  <td colSpan="7" className="mg-repayment-no-results">
                    No matching transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="mg-repayment-security-note">
        <CreditCard size={20} />
        <div>
          <strong>Secure payment processing</strong>
          <p>
            Payment processing will be enabled through an integrated
            payment provider. Your financial transactions will be
            recorded and verified securely.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Repayments;

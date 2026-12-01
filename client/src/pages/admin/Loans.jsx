import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout.jsx";

import {
  initialAdminLoans,
  formatLoanCurrency,
  formatLoanDate
} from "../../data/adminLoans";

const STORAGE_KEY = "moregains_admin_loans";

const getLoans = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

    return Array.isArray(saved) ? saved : initialAdminLoans;
  } catch {
    return initialAdminLoans;
  }
};

const statusClass = (status) => {
  const value = String(status || "").toLowerCase();

  if (value === "active") return "active";
  if (value === "completed") return "completed";
  if (value === "overdue") return "overdue";
  if (value === "defaulted") return "defaulted";
  if (value === "pending disbursement") return "pending";

  return "pending";
};

export default function AdminLoans() {
  const [loans, setLoans] = useState(getLoans);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");

  const [selectedLoan, setSelectedLoan] = useState(null);
  const [newStatus, setNewStatus] = useState("");
  const [statusNote, setStatusNote] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(loans));
  }, [loans]);

  const stats = useMemo(() => {
    const active = loans.filter(
      (loan) => loan.status === "Active"
    );

    const overdue = loans.filter(
      (loan) => loan.status === "Overdue"
    );

    const completed = loans.filter(
      (loan) => loan.status === "Completed"
    );

    return {
      total: loans.length,
      active: active.length,
      overdue: overdue.length,
      completed: completed.length,

      portfolio: loans.reduce(
        (sum, loan) => sum + Number(loan.principal || 0),
        0
      ),

      outstanding: loans.reduce(
        (sum, loan) => sum + Number(loan.outstandingBalance || 0),
        0
      ),

      collected: loans.reduce(
        (sum, loan) => sum + Number(loan.amountPaid || 0),
        0
      )
    };
  }, [loans]);

  const filteredLoans = useMemo(() => {
    return loans.filter((loan) => {
      const searchable = [
        loan.id,
        loan.applicationId,
        loan.customer,
        loan.businessName,
        loan.district,
        loan.agent,
        loan.phone
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchable.includes(
        search.toLowerCase()
      );

      const matchesStatus =
        statusFilter === "All" ||
        loan.status === statusFilter;

      const matchesType =
        typeFilter === "All" ||
        loan.loanType === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [loans, search, statusFilter, typeFilter]);

  const openLoan = (loan) => {
    setSelectedLoan(loan);
    setNewStatus(loan.status);
    setStatusNote("");
    setError("");
  };

  const closeLoan = () => {
    setSelectedLoan(null);
    setStatusNote("");
    setError("");
  };

  const saveStatus = (event) => {
    event.preventDefault();
    setError("");

    if (!newStatus) {
      setError("Select a loan status.");
      return;
    }

    if (!statusNote.trim()) {
      setError("Please provide a reason for the status change.");
      return;
    }

    if (
      newStatus === "Completed" &&
      Number(selectedLoan.outstandingBalance) > 0
    ) {
      setError(
        "A loan cannot be marked completed while an outstanding balance remains."
      );
      return;
    }

    if (
      newStatus === "Active" &&
      selectedLoan.status === "Completed"
    ) {
      setError(
        "A completed loan cannot be reactivated through this action."
      );
      return;
    }

    const updatedLoan = {
      ...selectedLoan,
      status: newStatus,
      statusNote: statusNote.trim(),
      statusUpdatedAt: new Date().toISOString()
    };

    setLoans((previous) =>
      previous.map((loan) =>
        loan.id === selectedLoan.id ? updatedLoan : loan
      )
    );

    closeLoan();
  };

  const exportLoans = () => {
    const headers = [
      "Loan ID",
      "Application ID",
      "Customer",
      "Business",
      "District",
      "Loan Type",
      "Principal",
      "Total Repayable",
      "Amount Paid",
      "Outstanding Balance",
      "Duration",
      "Status"
    ];

    const rows = filteredLoans.map((loan) => [
      loan.id,
      loan.applicationId,
      loan.customer,
      loan.businessName,
      loan.district,
      loan.loanType,
      loan.principal,
      loan.totalRepayable,
      loan.amountPaid,
      loan.outstandingBalance,
      loan.duration,
      loan.status
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) =>
            `"${String(value ?? "").replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "moregains-loan-portfolio.csv";
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <DashboardLayout role="admin">
      <div className="mg-admin-loans">

        {/* Header */}

        <div className="mg-admin-loans-header">
          <div>
            <span className="mg-admin-loans-eyebrow">
              FINANCIAL OPERATIONS
            </span>

            <h1>Loan Management</h1>

            <p>
              Monitor your loan portfolio, balances and repayment progress.
            </p>
          </div>

          <button
            className="mg-admin-loans-export"
            onClick={exportLoans}
          >
            ↓ Export Loan Records
          </button>
        </div>

        {/* Statistics */}

        <div className="mg-admin-loans-stats">

          <div className="mg-admin-loan-stat">
            <span>Total Loans</span>
            <strong>{stats.total}</strong>
            <small>Registered loan accounts</small>
          </div>

          <div className="mg-admin-loan-stat">
            <span>Active Loans</span>
            <strong>{stats.active}</strong>
            <small>Currently running</small>
          </div>

          <div className="mg-admin-loan-stat">
            <span>Overdue Loans</span>
            <strong>{stats.overdue}</strong>
            <small>Require attention</small>
          </div>

          <div className="mg-admin-loan-stat">
            <span>Completed Loans</span>
            <strong>{stats.completed}</strong>
            <small>Fully repaid</small>
          </div>

        </div>

        {/* Portfolio summary */}

        <div className="mg-admin-loan-portfolio">

          <div>
            <span>Total Principal Issued</span>
            <strong>{formatLoanCurrency(stats.portfolio)}</strong>
          </div>

          <div>
            <span>Total Collected</span>
            <strong>{formatLoanCurrency(stats.collected)}</strong>
          </div>

          <div>
            <span>Outstanding Portfolio</span>
            <strong>{formatLoanCurrency(stats.outstanding)}</strong>
          </div>

        </div>

        {/* Loan table */}

        <div className="mg-admin-loans-panel">

          <div className="mg-admin-loans-panel-heading">
            <div>
              <h2>Loan Portfolio</h2>
              <p>View and manage all registered loans.</p>
            </div>

            <span>{filteredLoans.length} records</span>
          </div>

          <div className="mg-admin-loans-toolbar">

            <div className="mg-admin-loans-search">
              <span>⌕</span>

              <input
                type="search"
                placeholder="Search loan, customer or district..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Overdue">Overdue</option>
              <option value="Completed">Completed</option>
              <option value="Defaulted">Defaulted</option>
              <option value="Pending Disbursement">
                Pending Disbursement
              </option>
            </select>

            <select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
            >
              <option value="All">All Loan Types</option>
              <option value="Business Loan">Business Loan</option>
              <option value="Personal Loan">Personal Loan</option>
              <option value="Emergency Loan">Emergency Loan</option>
            </select>

          </div>

          <div className="mg-admin-loans-table-wrap">

            <table className="mg-admin-loans-table">
              <thead>
                <tr>
                  <th>Loan Account</th>
                  <th>Customer</th>
                  <th>Principal</th>
                  <th>Outstanding</th>
                  <th>Repayment Progress</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredLoans.map((loan) => {
                  const progress =
                    loan.totalRepayable > 0
                      ? Math.min(
                          100,
                          Math.max(
                            0,
                            (loan.amountPaid / loan.totalRepayable) * 100
                          )
                        )
                      : 0;

                  return (
                    <tr key={loan.id}>

                      <td>
                        <div className="mg-admin-loan-account">
                          <strong>{loan.id}</strong>
                          <span>{loan.loanType}</span>
                        </div>
                      </td>

                      <td>
                        <div className="mg-admin-loan-customer">
                          <strong>{loan.customer}</strong>
                          <span>{loan.businessName}</span>
                        </div>
                      </td>

                      <td>
                        <strong>
                          {formatLoanCurrency(loan.principal)}
                        </strong>
                      </td>

                      <td>
                        <strong>
                          {formatLoanCurrency(loan.outstandingBalance)}
                        </strong>
                      </td>

                      <td>
                        <div className="mg-admin-loan-progress">
                          <div>
                            <span>{progress.toFixed(0)}%</span>
                          </div>

                          <div className="mg-admin-loan-progress-track">
                            <span style={{ width: `${progress}%` }} />
                          </div>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`mg-admin-loan-status ${statusClass(loan.status)}`}
                        >
                          {loan.status}
                        </span>
                      </td>

                      <td>
                        <button
                          className="mg-admin-loan-review"
                          onClick={() => openLoan(loan)}
                        >
                          View Loan
                        </button>
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>

            {filteredLoans.length === 0 && (
              <div className="mg-admin-loans-empty">
                <div>₦</div>
                <h3>No loans found</h3>
                <p>Try changing your search or filters.</p>
              </div>
            )}

          </div>

          <div className="mg-admin-loans-footer">
            Showing {filteredLoans.length} of {loans.length} loan records
          </div>

        </div>

        {/* Loan details modal */}

        {selectedLoan && (
          <div
            className="mg-admin-loan-overlay"
            onClick={closeLoan}
          >
            <div
              className="mg-admin-loan-modal"
              onClick={(event) => event.stopPropagation()}
            >

              <div className="mg-admin-loan-modal-header">
                <div>
                  <span>LOAN ACCOUNT</span>
                  <h2>{selectedLoan.customer}</h2>
                  <p>{selectedLoan.id}</p>
                </div>

                <button onClick={closeLoan}>×</button>
              </div>

              <div className="mg-admin-loan-modal-status">
                <span className={`mg-admin-loan-status ${statusClass(selectedLoan.status)}`}>
                  {selectedLoan.status}
                </span>

                <span>
                  Application: {selectedLoan.applicationId}
                </span>
              </div>

              <div className="mg-admin-loan-detail-grid">

                <div>
                  <span>Customer</span>
                  <strong>{selectedLoan.customer}</strong>
                </div>

                <div>
                  <span>Business</span>
                  <strong>{selectedLoan.businessName}</strong>
                </div>

                <div>
                  <span>Phone</span>
                  <strong>{selectedLoan.phone}</strong>
                </div>

                <div>
                  <span>District</span>
                  <strong>{selectedLoan.district}</strong>
                </div>

                <div>
                  <span>Assigned Agent</span>
                  <strong>{selectedLoan.agent}</strong>
                </div>

                <div>
                  <span>Loan Type</span>
                  <strong>{selectedLoan.loanType}</strong>
                </div>

                <div>
                  <span>Principal</span>
                  <strong>
                    {formatLoanCurrency(selectedLoan.principal)}
                  </strong>
                </div>

                <div>
                  <span>Interest Rate</span>
                  <strong>{selectedLoan.interestRate}%</strong>
                </div>

                <div>
                  <span>Total Repayable</span>
                  <strong>
                    {formatLoanCurrency(selectedLoan.totalRepayable)}
                  </strong>
                </div>

                <div>
                  <span>Amount Paid</span>
                  <strong>
                    {formatLoanCurrency(selectedLoan.amountPaid)}
                  </strong>
                </div>

                <div>
                  <span>Outstanding Balance</span>
                  <strong>
                    {formatLoanCurrency(selectedLoan.outstandingBalance)}
                  </strong>
                </div>

                <div>
                  <span>Duration</span>
                  <strong>{selectedLoan.duration} months</strong>
                </div>

                <div>
                  <span>Repayment Frequency</span>
                  <strong>{selectedLoan.repaymentFrequency}</strong>
                </div>

                <div>
                  <span>Disbursement Date</span>
                  <strong>
                    {formatLoanDate(selectedLoan.disbursementDate)}
                  </strong>
                </div>

                <div>
                  <span>First Repayment</span>
                  <strong>
                    {formatLoanDate(selectedLoan.firstRepaymentDate)}
                  </strong>
                </div>

                <div>
                  <span>Maturity Date</span>
                  <strong>
                    {formatLoanDate(selectedLoan.maturityDate)}
                  </strong>
                </div>

              </div>

              <div className="mg-admin-loan-repayment-summary">
                <div>
                  <strong>Repayment Progress</strong>
                  <span>
                    {selectedLoan.totalRepayable > 0
                      ? (
                          (selectedLoan.amountPaid /
                            selectedLoan.totalRepayable) *
                          100
                        ).toFixed(1)
                      : 0}%
                  </span>
                </div>

                <div className="mg-admin-loan-progress-track">
                  <span
                    style={{
                      width: `${
                        selectedLoan.totalRepayable > 0
                          ? Math.min(
                              100,
                              (selectedLoan.amountPaid /
                                selectedLoan.totalRepayable) *
                                100
                            )
                          : 0
                      }%`
                    }}
                  />
                </div>
              </div>

              <form
                className="mg-admin-loan-status-form"
                onSubmit={saveStatus}
              >
                <h3>Loan Status Management</h3>

                <label>
                  Update Status

                  <select
                    value={newStatus}
                    onChange={(event) => setNewStatus(event.target.value)}
                  >
                    <option value="Active">Active</option>
                    <option value="Overdue">Overdue</option>
                    <option value="Defaulted">Defaulted</option>
                    <option value="Completed">Completed</option>
                  </select>
                </label>

                <label>
                  Reason for Change

                  <textarea
                    rows="3"
                    value={statusNote}
                    onChange={(event) => setStatusNote(event.target.value)}
                    placeholder="Explain why this status is being changed..."
                  />
                </label>

                {error && (
                  <div className="mg-admin-loan-error">
                    {error}
                  </div>
                )}

                <div className="mg-admin-loan-actions">
                  <button type="button" onClick={closeLoan}>
                    Close
                  </button>

                  <button type="submit">
                    Save Status
                  </button>
                </div>
              </form>

            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
}

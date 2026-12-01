import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout.jsx";

import {
  initialAdminRepayments,
  formatRepaymentCurrency,
  formatRepaymentDate
} from "../../data/adminRepayments";

import { initialAdminLoans } from "../../data/adminLoans";

const REPAYMENT_KEY = "moregains_admin_repayments";
const LOAN_KEY = "moregains_admin_loans";

const readStorage = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const statusClass = (status) => {
  const classes = {
    Successful: "success",
    Pending: "pending",
    Failed: "danger",
    Overdue: "overdue"
  };

  return classes[status] || "muted";
};

function AdminRepayments() {
  const [repayments, setRepayments] = useState(() =>
    readStorage(REPAYMENT_KEY, initialAdminRepayments)
  );

  const [loans, setLoans] = useState(() =>
    readStorage(LOAN_KEY, initialAdminLoans)
  );

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selected, setSelected] = useState(null);
  const [notice, setNotice] = useState("");

  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    loanId: "",
    amount: "",
    paymentMethod: "Bank Transfer",
    reference: "",
    notes: ""
  });

  useEffect(() => {
    localStorage.setItem(REPAYMENT_KEY, JSON.stringify(repayments));
  }, [repayments]);

  useEffect(() => {
    localStorage.setItem(LOAN_KEY, JSON.stringify(loans));
  }, [loans]);

  const stats = useMemo(() => {
    const successful = repayments.filter(
      (item) => item.status === "Successful"
    );

    return {
      total: repayments.length,

      successful: successful.length,

      pending: repayments.filter(
        (item) => item.status === "Pending"
      ).length,

      overdue: repayments.filter(
        (item) => item.status === "Overdue"
      ).length,

      failed: repayments.filter(
        (item) => item.status === "Failed"
      ).length,

      collected: successful.reduce(
        (sum, item) => sum + Number(item.amount || 0),
        0
      ),

      pendingAmount: repayments
        .filter((item) =>
          ["Pending", "Overdue"].includes(item.status)
        )
        .reduce((sum, item) => sum + Number(item.amount || 0), 0)
    };
  }, [repayments]);

  const filteredRepayments = useMemo(() => {
    return repayments.filter((item) => {
      const term = search.toLowerCase();

      const matchesSearch = [
        item.id,
        item.loanId,
        item.customer,
        item.businessName,
        item.reference
      ].some((value) =>
        String(value || "").toLowerCase().includes(term)
      );

      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [repayments, search, statusFilter]);

  const updateLoanBalance = (repayment) => {
    const updatedLoans = loans.map((loan) => {
      if (loan.id !== repayment.loanId) return loan;

      const amount = Number(repayment.amount);
      const currentBalance = Number(loan.outstandingBalance || 0);

      const actualPayment = Math.min(amount, currentBalance);

      const newBalance = Math.max(
        0,
        currentBalance - actualPayment
      );

      const newAmountPaid =
        Number(loan.amountPaid || 0) + actualPayment;

      return {
        ...loan,
        amountPaid: newAmountPaid,
        outstandingBalance: newBalance,
        status: newBalance === 0 ? "Completed" : loan.status
      };
    });

    setLoans(updatedLoans);

    localStorage.setItem(
      LOAN_KEY,
      JSON.stringify(updatedLoans)
    );
  };

  const confirmRepayment = (id) => {
    const repayment = repayments.find((item) => item.id === id);

    if (!repayment || repayment.status === "Successful") {
      return;
    }

    const loan = loans.find(
      (item) => item.id === repayment.loanId
    );

    if (!loan) {
      setNotice("The associated loan record could not be found.");
      return;
    }

    if (Number(loan.outstandingBalance) <= 0) {
      setNotice("This loan has no outstanding balance.");
      return;
    }

    const amount = Number(repayment.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      setNotice("Invalid repayment amount.");
      return;
    }

    const alreadyPaid = repayments
      .filter(
        (item) =>
          item.loanId === repayment.loanId &&
          item.status === "Successful" &&
          item.id !== repayment.id
      )
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const remaining = Math.max(
      0,
      Number(loan.totalRepayable || 0) -
        Number(loan.amountPaid || 0)
    );

    if (alreadyPaid >= Number(loan.totalRepayable || 0)) {
      setNotice("This loan has already been fully repaid.");
      return;
    }

    if (amount > remaining) {
      setNotice(
        "This repayment exceeds the remaining loan balance. Adjust the amount first."
      );
      return;
    }

    const updatedRepayment = {
      ...repayment,
      status: "Successful",
      paymentDate: new Date().toISOString().slice(0, 10)
    };

    const updatedRepayments = repayments.map((item) =>
      item.id === id ? updatedRepayment : item
    );

    setRepayments(updatedRepayments);

    updateLoanBalance(updatedRepayment);

    setSelected(null);
    setNotice("Repayment confirmed and loan balance updated.");
  };

  const markFailed = (id) => {
    const updated = repayments.map((item) =>
      item.id === id && item.status !== "Successful"
        ? { ...item, status: "Failed" }
        : item
    );

    setRepayments(updated);
    setSelected(null);
    setNotice("Repayment marked as failed.");
  };

  const handleCreateRepayment = (event) => {
    event.preventDefault();

    const loan = loans.find(
      (item) => item.id === form.loanId
    );

    const amount = Number(form.amount);

    if (!loan) {
      setNotice("Select a valid loan.");
      return;
    }

    if (
      !Number.isFinite(amount) ||
      amount <= 0 ||
      amount > Number(loan.outstandingBalance)
    ) {
      setNotice("Enter a valid amount within the outstanding balance.");
      return;
    }

    if (!form.reference.trim()) {
      setNotice("Enter a payment reference.");
      return;
    }

    const newRepayment = {
      id: `MG-RP-${Date.now()}`,
      loanId: loan.id,
      customerId: loan.customerId,
      customer: loan.customer,
      businessName: loan.businessName,
      amount,
      paymentMethod: form.paymentMethod,
      reference: form.reference.trim(),
      dueDate: new Date().toISOString().slice(0, 10),
      paymentDate: "",
      status: "Pending",
      notes: form.notes.trim() || "Manually recorded repayment."
    };

    setRepayments((previous) => [
      newRepayment,
      ...previous
    ]);

    setForm({
      loanId: "",
      amount: "",
      paymentMethod: "Bank Transfer",
      reference: "",
      notes: ""
    });

    setShowForm(false);
    setNotice("Repayment record created. Awaiting confirmation.");
  };

  const exportCSV = () => {
    const headers = [
      "Repayment ID",
      "Loan ID",
      "Customer",
      "Business",
      "Amount",
      "Payment Method",
      "Reference",
      "Due Date",
      "Payment Date",
      "Status"
    ];

    const rows = filteredRepayments.map((item) => [
      item.id,
      item.loanId,
      item.customer,
      item.businessName,
      item.amount,
      item.paymentMethod,
      item.reference,
      item.dueDate,
      item.paymentDate,
      item.status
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
    link.download = "moregains-repayments.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout role="admin">
      <div className="mg-admin-repayments">

        <div className="mg-admin-repayments-header">
          <div>
            <span className="mg-admin-eyebrow">
              FINANCIAL MANAGEMENT
            </span>

            <h1>Repayments</h1>

            <p>
              Monitor customer repayments and outstanding loan balances.
            </p>
          </div>

          <div className="mg-repayment-header-actions">
            <button
              className="mg-repayment-export"
              onClick={exportCSV}
            >
              ↓ Export CSV
            </button>

            <button
              className="mg-repayment-add"
              onClick={() => setShowForm(true)}
            >
              + Record Repayment
            </button>
          </div>
        </div>

        {notice && (
          <div className="mg-repayment-notice">
            <span>{notice}</span>
            <button onClick={() => setNotice("")}>×</button>
          </div>
        )}

        <div className="mg-repayment-stats">
          <div>
            <span>Total Records</span>
            <strong>{stats.total}</strong>
            <small>All repayment records</small>
          </div>

          <div>
            <span>Successful Payments</span>
            <strong>{stats.successful}</strong>
            <small>{stats.total ? Math.round((stats.successful / stats.total) * 100) : 0}% of records</small>
          </div>

          <div>
            <span>Pending / Overdue</span>
            <strong>{stats.pending + stats.overdue}</strong>
            <small>{formatRepaymentCurrency(stats.pendingAmount)}</small>
          </div>

          <div className="highlight">
            <span>Total Collected</span>
            <strong>{formatRepaymentCurrency(stats.collected)}</strong>
            <small>Confirmed repayments</small>
          </div>
        </div>

        <div className="mg-repayment-status-summary">
          <span>Pending: <strong>{stats.pending}</strong></span>
          <span>Overdue: <strong>{stats.overdue}</strong></span>
          <span>Failed: <strong>{stats.failed}</strong></span>
          <span>Successful: <strong>{stats.successful}</strong></span>
        </div>

        <div className="mg-repayment-toolbar">
          <input
            type="search"
            placeholder="Search customer, loan ID or reference..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All statuses</option>
            <option value="Pending">Pending</option>
            <option value="Successful">Successful</option>
            <option value="Overdue">Overdue</option>
            <option value="Failed">Failed</option>
          </select>
        </div>

        <div className="mg-repayment-table-card">
          <div className="mg-repayment-table-heading">
            <h2>Repayment Transactions</h2>
            <p>{filteredRepayments.length} record(s) found</p>
          </div>

          <div className="mg-repayment-table-wrap">
            <table className="mg-repayment-table">
              <thead>
                <tr>
                  <th>Repayment</th>
                  <th>Customer</th>
                  <th>Loan ID</th>
                  <th>Amount</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredRepayments.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.id}</strong>
                      <small>{item.reference}</small>
                    </td>

                    <td>
                      <strong>{item.customer}</strong>
                      <small>{item.businessName}</small>
                    </td>

                    <td>{item.loanId}</td>

                    <td>
                      <strong>
                        {formatRepaymentCurrency(item.amount)}
                      </strong>
                    </td>

                    <td>
                      {formatRepaymentDate(item.dueDate)}
                    </td>

                    <td>
                      <span
                        className={`mg-repayment-status ${statusClass(item.status)}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td>
                      <button
                        className="mg-repayment-view"
                        onClick={() => setSelected(item)}
                      >
                        View details
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredRepayments.length === 0 && (
                  <tr>
                    <td colSpan="7" className="mg-repayment-empty">
                      No repayment records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {selected && (
          <div
            className="mg-repayment-overlay"
            onClick={() => setSelected(null)}
          >
            <div
              className="mg-repayment-modal"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="mg-repayment-modal-header">
                <div>
                  <span>REPAYMENT DETAILS</span>
                  <h2>{selected.id}</h2>
                </div>

                <button onClick={() => setSelected(null)}>×</button>
              </div>

              <div className="mg-repayment-amount-card">
                <span>Repayment Amount</span>
                <strong>
                  {formatRepaymentCurrency(selected.amount)}
                </strong>

                <span className={`mg-repayment-status ${statusClass(selected.status)}`}>
                  {selected.status}
                </span>
              </div>

              <div className="mg-repayment-details-grid">
                <div>
                  <span>Customer</span>
                  <strong>{selected.customer}</strong>
                </div>

                <div>
                  <span>Business</span>
                  <strong>{selected.businessName}</strong>
                </div>

                <div>
                  <span>Loan ID</span>
                  <strong>{selected.loanId}</strong>
                </div>

                <div>
                  <span>Payment Method</span>
                  <strong>{selected.paymentMethod}</strong>
                </div>

                <div>
                  <span>Reference</span>
                  <strong>{selected.reference}</strong>
                </div>

                <div>
                  <span>Due Date</span>
                  <strong>{formatRepaymentDate(selected.dueDate)}</strong>
                </div>

                <div>
                  <span>Payment Date</span>
                  <strong>{formatRepaymentDate(selected.paymentDate)}</strong>
                </div>
              </div>

              <div className="mg-repayment-notes">
                <span>Notes</span>
                <p>{selected.notes || "No additional notes."}</p>
              </div>

              {selected.status !== "Successful" && (
                <div className="mg-repayment-actions">
                  <button
                    className="mg-repayment-confirm"
                    onClick={() => confirmRepayment(selected.id)}
                  >
                    Confirm Payment
                  </button>

                  <button
                    className="mg-repayment-fail"
                    onClick={() => markFailed(selected.id)}
                  >
                    Mark as Failed
                  </button>
                </div>
              )}

              <p className="mg-repayment-warning">
                Demo mode: confirming a repayment updates local loan balances only.
              </p>
            </div>
          </div>
        )}

        {showForm && (
          <div
            className="mg-repayment-overlay"
            onClick={() => setShowForm(false)}
          >
            <form
              className="mg-repayment-modal"
              onSubmit={handleCreateRepayment}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="mg-repayment-modal-header">
                <div>
                  <span>NEW TRANSACTION</span>
                  <h2>Record Repayment</h2>
                </div>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                >
                  ×
                </button>
              </div>

              <div className="mg-repayment-form">
                <label>
                  Customer Loan

                  <select
                    required
                    value={form.loanId}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        loanId: event.target.value
                      })
                    }
                  >
                    <option value="">Select an active loan</option>

                    {loans
                      .filter(
                        (loan) =>
                          loan.status === "Active" &&
                          Number(loan.outstandingBalance) > 0
                      )
                      .map((loan) => (
                        <option key={loan.id} value={loan.id}>
                          {loan.customer} — {loan.id}
                        </option>
                      ))}
                  </select>
                </label>

                {form.loanId && (
                  <div className="mg-repayment-balance-hint">
                    Outstanding balance:{" "}
                    <strong>
                      {formatRepaymentCurrency(
                        loans.find((loan) => loan.id === form.loanId)
                          ?.outstandingBalance
                      )}
                    </strong>
                  </div>
                )}

                <label>
                  Amount (₦)

                  <input
                    type="number"
                    min="1"
                    required
                    value={form.amount}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        amount: event.target.value
                      })
                    }
                    placeholder="Enter repayment amount"
                  />
                </label>

                <label>
                  Payment Method

                  <select
                    value={form.paymentMethod}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        paymentMethod: event.target.value
                      })
                    }
                  >
                    <option>Bank Transfer</option>
                    <option>Card Payment</option>
                    <option>Cash</option>
                    <option>Other</option>
                  </select>
                </label>

                <label>
                  Transaction Reference

                  <input
                    required
                    value={form.reference}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        reference: event.target.value
                      })
                    }
                    placeholder="Enter payment reference"
                  />
                </label>

                <label>
                  Notes

                  <textarea
                    rows="3"
                    value={form.notes}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        notes: event.target.value
                      })
                    }
                    placeholder="Additional information..."
                  />
                </label>

                <button
                  type="submit"
                  className="mg-repayment-submit"
                >
                  Create Repayment Record
                </button>
              </div>
            </form>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
}

export default AdminRepayments;

import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout.jsx";

import {
  initialAdminDisbursements,
  formatDisbursementCurrency,
  formatDisbursementDate
} from "../../data/adminDisbursements";

import { initialAdminLoans } from "../../data/adminLoans";

const STORAGE_KEY = "moregains_admin_disbursements";
const LOANS_KEY = "moregains_admin_loans";

const getStoredData = (key, fallback) => {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch {
    return fallback;
  }
};

const statusClass = (status) => {
  const classes = {
    Pending: "pending",
    Processing: "processing",
    Disbursed: "success",
    Failed: "danger",
    Cancelled: "muted"
  };

  return classes[status] || "muted";
};

function Disbursements() {
  const [disbursements, setDisbursements] = useState(() =>
    getStoredData(STORAGE_KEY, initialAdminDisbursements)
  );

  const [loans, setLoans] = useState(() =>
    getStoredData(LOANS_KEY, initialAdminLoans)
  );

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selected, setSelected] = useState(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(disbursements));
  }, [disbursements]);

  useEffect(() => {
    localStorage.setItem(LOANS_KEY, JSON.stringify(loans));
  }, [loans]);

  const stats = useMemo(() => {
    const successful = disbursements.filter(
      (item) => item.status === "Disbursed"
    );

    return {
      total: disbursements.length,

      pending: disbursements.filter(
        (item) => item.status === "Pending"
      ).length,

      processing: disbursements.filter(
        (item) => item.status === "Processing"
      ).length,

      successful: successful.length,

      failed: disbursements.filter(
        (item) => item.status === "Failed"
      ).length,

      released: successful.reduce(
        (sum, item) => sum + Number(item.amount || 0),
        0
      ),

      pendingAmount: disbursements
        .filter((item) =>
          ["Pending", "Processing"].includes(item.status)
        )
        .reduce((sum, item) => sum + Number(item.amount || 0), 0)
    };
  }, [disbursements]);

  const filteredDisbursements = useMemo(() => {
    return disbursements.filter((item) => {
      const term = search.toLowerCase();

      const matchesSearch = [
        item.id,
        item.applicationId,
        item.customer,
        item.businessName,
        item.district,
        item.reference
      ].some((value) =>
        String(value || "").toLowerCase().includes(term)
      );

      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [disbursements, search, statusFilter]);

  const updateStatus = (id, newStatus) => {
    const current = disbursements.find((item) => item.id === id);

    if (!current) return;

    if (["Disbursed", "Cancelled"].includes(current.status)) {
      setNotice("This transaction has already been finalized.");
      return;
    }

    if (
      newStatus === "Disbursed" &&
      !current.reference.trim()
    ) {
      setNotice("A transaction reference is required before confirmation.");
      return;
    }

    const updated = disbursements.map((item) =>
      item.id === id
        ? {
            ...item,
            status: newStatus,
            completedDate:
              newStatus === "Disbursed"
                ? new Date().toISOString().slice(0, 10)
                : ""
          }
        : item
    );

    setDisbursements(updated);

    if (newStatus === "Disbursed") {
      const alreadyExists = loans.some(
        (loan) => loan.id === current.id.replace("DS", "LN")
      );

      if (!alreadyExists) {
        const today = new Date();
        const firstRepayment = new Date(today);
        firstRepayment.setMonth(firstRepayment.getMonth() + 1);

        const maturity = new Date(today);
        maturity.setFullYear(maturity.getFullYear() + 1);

        const principal = Number(current.amount);
        const totalRepayable = Math.round(principal * 1.1);

        const newLoan = {
          id: current.id.replace("DS", "LN"),
          applicationId: current.applicationId,
          customerId: current.customerId,
          customer: current.customer,
          businessName: current.businessName,
          phone: current.phone,
          district: current.district,
          agent: current.agent,
          loanType: "Business Loan",
          principal,
          interestRate: 10,
          duration: 12,
          totalRepayable,
          amountPaid: 0,
          outstandingBalance: totalRepayable,
          disbursementDate: today.toISOString().slice(0, 10),
          firstRepaymentDate: firstRepayment.toISOString().slice(0, 10),
          maturityDate: maturity.toISOString().slice(0, 10),
          repaymentFrequency: "Monthly",
          status: "Active"
        };

        const updatedLoans = [...loans, newLoan];

        setLoans(updatedLoans);
        localStorage.setItem(
          LOANS_KEY,
          JSON.stringify(updatedLoans)
        );
      }
    }

    setSelected(null);

    setNotice(
      newStatus === "Disbursed"
        ? "Disbursement confirmed. A loan record has been created."
        : `Transaction status updated to ${newStatus}.`
    );
  };

  const exportCSV = () => {
    const headers = [
      "Disbursement ID",
      "Application ID",
      "Customer",
      "Business",
      "District",
      "Amount",
      "Bank",
      "Account Number",
      "Reference",
      "Status"
    ];

    const rows = filteredDisbursements.map((item) => [
      item.id,
      item.applicationId,
      item.customer,
      item.businessName,
      item.district,
      item.amount,
      item.bank,
      item.accountNumber,
      item.reference,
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
    link.download = "moregains-disbursements.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout role="admin">
      <div className="mg-admin-disbursements">

        <div className="mg-admin-disbursements-header">
          <div>
            <span className="mg-admin-eyebrow">FINANCIAL MANAGEMENT</span>
            <h1>Disbursements</h1>
            <p>
              Manage approved loan payouts and monitor fund releases.
            </p>
          </div>

          <button
            className="mg-disbursement-export"
            onClick={exportCSV}
          >
            ↓ Export CSV
          </button>
        </div>

        {notice && (
          <div className="mg-disbursement-notice">
            <span>{notice}</span>
            <button onClick={() => setNotice("")}>×</button>
          </div>
        )}

        <div className="mg-disbursement-stats">
          <div className="mg-disbursement-stat">
            <span>Total Disbursements</span>
            <strong>{stats.total}</strong>
            <small>All recorded transactions</small>
          </div>

          <div className="mg-disbursement-stat">
            <span>Successfully Released</span>
            <strong>{stats.successful}</strong>
            <small>Completed payouts</small>
          </div>

          <div className="mg-disbursement-stat">
            <span>Pending / Processing</span>
            <strong>{stats.pending + stats.processing}</strong>
            <small>
              {formatDisbursementCurrency(stats.pendingAmount)}
            </small>
          </div>

          <div className="mg-disbursement-stat highlight">
            <span>Total Funds Released</span>
            <strong>{formatDisbursementCurrency(stats.released)}</strong>
            <small>Confirmed disbursements</small>
          </div>
        </div>

        <div className="mg-disbursement-breakdown">
          <div>
            <span className="mg-disbursement-dot pending"></span>
            Pending <strong>{stats.pending}</strong>
          </div>

          <div>
            <span className="mg-disbursement-dot processing"></span>
            Processing <strong>{stats.processing}</strong>
          </div>

          <div>
            <span className="mg-disbursement-dot success"></span>
            Disbursed <strong>{stats.successful}</strong>
          </div>

          <div>
            <span className="mg-disbursement-dot danger"></span>
            Failed <strong>{stats.failed}</strong>
          </div>
        </div>

        <div className="mg-disbursement-toolbar">
          <input
            type="search"
            placeholder="Search customer, ID, business or reference..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All statuses</option>
            <option value="Pending">Pending</option>
            <option value="Processing">Processing</option>
            <option value="Disbursed">Disbursed</option>
            <option value="Failed">Failed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        <div className="mg-disbursement-table-card">
          <div className="mg-disbursement-table-heading">
            <div>
              <h2>Transaction Records</h2>
              <p>
                {filteredDisbursements.length} transaction(s) found
              </p>
            </div>
          </div>

          <div className="mg-disbursement-table-wrap">
            <table className="mg-disbursement-table">
              <thead>
                <tr>
                  <th>Transaction</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Bank</th>
                  <th>Initiated</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredDisbursements.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.id}</strong>
                      <small>{item.reference || "No reference"}</small>
                    </td>

                    <td>
                      <strong>{item.customer}</strong>
                      <small>{item.businessName}</small>
                    </td>

                    <td>
                      <strong>
                        {formatDisbursementCurrency(item.amount)}
                      </strong>
                    </td>

                    <td>
                      <strong>{item.bank}</strong>
                      <small>{item.accountNumber}</small>
                    </td>

                    <td>
                      {formatDisbursementDate(item.initiatedDate)}
                    </td>

                    <td>
                      <span
                        className={`mg-disbursement-status ${statusClass(item.status)}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td>
                      <button
                        className="mg-disbursement-view"
                        onClick={() => setSelected(item)}
                      >
                        View details
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredDisbursements.length === 0 && (
                  <tr>
                    <td colSpan="7" className="mg-disbursement-empty">
                      No disbursement records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {selected && (
          <div
            className="mg-disbursement-modal-overlay"
            onClick={() => setSelected(null)}
          >
            <div
              className="mg-disbursement-modal"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="mg-disbursement-modal-header">
                <div>
                  <span>TRANSACTION DETAILS</span>
                  <h2>{selected.id}</h2>
                </div>

                <button onClick={() => setSelected(null)}>×</button>
              </div>

              <div className="mg-disbursement-modal-amount">
                <span>Disbursement Amount</span>
                <strong>
                  {formatDisbursementCurrency(selected.amount)}
                </strong>
                <span
                  className={`mg-disbursement-status ${statusClass(selected.status)}`}
                >
                  {selected.status}
                </span>
              </div>

              <div className="mg-disbursement-details-grid">
                <div>
                  <span>Customer</span>
                  <strong>{selected.customer}</strong>
                </div>

                <div>
                  <span>Business</span>
                  <strong>{selected.businessName}</strong>
                </div>

                <div>
                  <span>Application ID</span>
                  <strong>{selected.applicationId}</strong>
                </div>

                <div>
                  <span>Customer Phone</span>
                  <strong>{selected.phone}</strong>
                </div>

                <div>
                  <span>Bank</span>
                  <strong>{selected.bank}</strong>
                </div>

                <div>
                  <span>Account Name</span>
                  <strong>{selected.accountName}</strong>
                </div>

                <div>
                  <span>Account Number</span>
                  <strong>{selected.accountNumber}</strong>
                </div>

                <div>
                  <span>Transaction Reference</span>
                  <strong>{selected.reference || "Not available"}</strong>
                </div>

                <div>
                  <span>District</span>
                  <strong>{selected.district}</strong>
                </div>

                <div>
                  <span>Assigned Agent</span>
                  <strong>{selected.agent}</strong>
                </div>

                <div>
                  <span>Initiated Date</span>
                  <strong>
                    {formatDisbursementDate(selected.initiatedDate)}
                  </strong>
                </div>

                <div>
                  <span>Completed Date</span>
                  <strong>
                    {formatDisbursementDate(selected.completedDate)}
                  </strong>
                </div>
              </div>

              <div className="mg-disbursement-notes">
                <span>Transaction Notes</span>
                <p>{selected.notes || "No additional notes."}</p>
              </div>

              {!["Disbursed", "Cancelled"].includes(selected.status) && (
                <div className="mg-disbursement-actions">
                  {selected.status === "Pending" && (
                    <button
                      className="mg-disbursement-processing"
                      onClick={() =>
                        updateStatus(selected.id, "Processing")
                      }
                    >
                      Mark as Processing
                    </button>
                  )}

                  {selected.status === "Processing" && (
                    <button
                      className="mg-disbursement-success"
                      onClick={() =>
                        updateStatus(selected.id, "Disbursed")
                      }
                    >
                      Confirm Successful Disbursement
                    </button>
                  )}

                  <button
                    className="mg-disbursement-failed"
                    onClick={() =>
                      updateStatus(selected.id, "Failed")
                    }
                  >
                    Mark as Failed
                  </button>

                  <button
                    className="mg-disbursement-cancel"
                    onClick={() =>
                      updateStatus(selected.id, "Cancelled")
                    }
                  >
                    Cancel Transaction
                  </button>
                </div>
              )}

              <p className="mg-disbursement-demo-warning">
                Demo mode: status changes do not initiate real bank transfers.
              </p>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default Disbursements;

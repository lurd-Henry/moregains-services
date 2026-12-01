import { useMemo, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout.jsx";

import { initialAdminLoans } from "../../data/adminLoans";
import { initialAdminDisbursements } from "../../data/adminDisbursements";
import { initialAdminRepayments } from "../../data/adminRepayments";
import { initialAdminAgents } from "../../data/adminAgents";

const readData = (key, fallback) => {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch {
    return fallback;
  }
};

const currency = (amount) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0
  }).format(Number(amount) || 0);

const percentage = (value, total) =>
  total ? Math.round((value / total) * 100) : 0;

function AdminReports() {
  const [period, setPeriod] = useState("all");

  const [loans] = useState(() =>
    readData("moregains_admin_loans", initialAdminLoans)
  );

  const [disbursements] = useState(() =>
    readData(
      "moregains_admin_disbursements",
      initialAdminDisbursements
    )
  );

  const [repayments] = useState(() =>
    readData("moregains_admin_repayments", initialAdminRepayments)
  );

  const [agents] = useState(() =>
    readData("moregains_admin_agents", initialAdminAgents)
  );

  const report = useMemo(() => {
    const successfulDisbursements = disbursements.filter(
      (item) => item.status === "Disbursed"
    );

    const successfulRepayments = repayments.filter(
      (item) => item.status === "Successful"
    );

    const activeLoans = loans.filter(
      (item) => item.status === "Active"
    );

    const overdueLoans = loans.filter(
      (item) => item.status === "Overdue"
    );

    const completedLoans = loans.filter(
      (item) => item.status === "Completed"
    );

    const totalDisbursed = successfulDisbursements.reduce(
      (sum, item) => sum + Number(item.amount || 0),
      0
    );

    const totalCollected = successfulRepayments.reduce(
      (sum, item) => sum + Number(item.amount || 0),
      0
    );

    const outstanding = loans.reduce(
      (sum, item) => sum + Number(item.outstandingBalance || 0),
      0
    );

    const totalPortfolio = loans.reduce(
      (sum, item) => sum + Number(item.principal || 0),
      0
    );

    const districts = {};

    loans.forEach((loan) => {
      const district = loan.district || "Unassigned";

      if (!districts[district]) {
        districts[district] = {
          name: district,
          loans: 0,
          disbursed: 0,
          collected: 0,
          outstanding: 0
        };
      }

      districts[district].loans += 1;
      districts[district].disbursed += Number(loan.principal || 0);
      districts[district].collected += Number(loan.amountPaid || 0);
      districts[district].outstanding += Number(
        loan.outstandingBalance || 0
      );
    });

    const districtPerformance = Object.values(districts).sort(
      (a, b) => b.disbursed - a.disbursed
    );

    const totalCollectedRecords = successfulRepayments.length;

    return {
      totalDisbursed,
      totalCollected,
      outstanding,
      totalPortfolio,
      activeLoans: activeLoans.length,
      overdueLoans: overdueLoans.length,
      completedLoans: completedLoans.length,
      successfulRepayments: totalCollectedRecords,
      failedRepayments: repayments.filter(
        (item) => item.status === "Failed"
      ).length,
      pendingRepayments: repayments.filter(
        (item) => item.status === "Pending"
      ).length,
      activeAgents: agents.filter(
        (item) => item.status === "Active"
      ).length,
      districtPerformance,
      collectionRate: percentage(
        totalCollected,
        loans.reduce(
          (sum, item) => sum + Number(item.totalRepayable || 0),
          0
        )
      )
    };
  }, [loans, disbursements, repayments, agents]);

  const exportReport = () => {
    const rows = [
      ["MOREGAINS SERVICES - MANAGEMENT REPORT"],
      ["Report Period", period],
      [],
      ["METRIC", "VALUE"],
      ["Total Loan Portfolio", report.totalPortfolio],
      ["Total Disbursed", report.totalDisbursed],
      ["Total Collected", report.totalCollected],
      ["Outstanding Balance", report.outstanding],
      ["Active Loans", report.activeLoans],
      ["Overdue Loans", report.overdueLoans],
      ["Completed Loans", report.completedLoans],
      ["Successful Repayments", report.successfulRepayments],
      ["Pending Repayments", report.pendingRepayments],
      ["Failed Repayments", report.failedRepayments],
      ["Active Agents", report.activeAgents],
      [],
      ["DISTRICT PERFORMANCE"],
      ["District", "Loans", "Disbursed", "Collected", "Outstanding"],
      ...report.districtPerformance.map((district) => [
        district.name,
        district.loans,
        district.disbursed,
        district.collected,
        district.outstanding
      ])
    ];

    const csv = rows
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
    link.download = "moregains-management-report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout role="admin">
      <div className="mg-admin-reports">

        <div className="mg-admin-reports-header">
          <div>
            <span className="mg-admin-eyebrow">
              BUSINESS INTELLIGENCE
            </span>

            <h1>Reports & Analytics</h1>

            <p>
              Monitor financial performance and operational activities.
            </p>
          </div>

          <div className="mg-report-actions">
            <select
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
            >
              <option value="all">All-time overview</option>
              <option value="monthly">Monthly</option>
              <option value="quarterly">Quarterly</option>
              <option value="yearly">Yearly</option>
            </select>

            <button onClick={exportReport}>
              ↓ Export Report
            </button>
          </div>
        </div>

        <div className="mg-report-notice">
          <strong>Management overview</strong>
          <span>
            Figures are currently based on demonstration records.
            Date filtering will be connected to actual transaction dates
            during backend integration.
          </span>
        </div>

        <div className="mg-report-section-title">
          <h2>Financial Overview</h2>
          <p>Portfolio and cash movement</p>
        </div>

        <div className="mg-report-financial-grid">

          <div className="mg-report-card">
            <span>Total Loan Portfolio</span>
            <strong>{currency(report.totalPortfolio)}</strong>
            <small>Recorded loan principal</small>
          </div>

          <div className="mg-report-card">
            <span>Total Disbursed</span>
            <strong>{currency(report.totalDisbursed)}</strong>
            <small>Successfully released funds</small>
          </div>

          <div className="mg-report-card">
            <span>Total Collected</span>
            <strong>{currency(report.totalCollected)}</strong>
            <small>Confirmed repayments</small>
          </div>

          <div className="mg-report-card dark">
            <span>Outstanding Balance</span>
            <strong>{currency(report.outstanding)}</strong>
            <small>Remaining loan balances</small>
          </div>

        </div>

        <div className="mg-report-section-title">
          <h2>Loan Performance</h2>
          <p>Current loan portfolio status</p>
        </div>

        <div className="mg-report-loan-grid">

          <div>
            <span>Active Loans</span>
            <strong>{report.activeLoans}</strong>
          </div>

          <div>
            <span>Overdue Loans</span>
            <strong>{report.overdueLoans}</strong>
          </div>

          <div>
            <span>Completed Loans</span>
            <strong>{report.completedLoans}</strong>
          </div>

          <div>
            <span>Collection Rate</span>
            <strong>{report.collectionRate}%</strong>
          </div>

        </div>

        <div className="mg-report-section-title">
          <h2>Repayment Performance</h2>
          <p>Payment processing and collection records</p>
        </div>

        <div className="mg-report-repayment-grid">

          <div>
            <span>Successful</span>
            <strong>{report.successfulRepayments}</strong>
          </div>

          <div>
            <span>Pending Confirmation</span>
            <strong>{report.pendingRepayments}</strong>
          </div>

          <div>
            <span>Failed</span>
            <strong>{report.failedRepayments}</strong>
          </div>

        </div>

        <div className="mg-report-section-title">
          <h2>District Performance</h2>
          <p>Loan activity across operating districts</p>
        </div>

        <div className="mg-report-district-card">

          <div className="mg-report-district-table-wrap">
            <table className="mg-report-district-table">
              <thead>
                <tr>
                  <th>District</th>
                  <th>Loans</th>
                  <th>Disbursed</th>
                  <th>Collected</th>
                  <th>Outstanding</th>
                </tr>
              </thead>

              <tbody>
                {report.districtPerformance.map((district) => (
                  <tr key={district.name}>
                    <td>
                      <strong>{district.name}</strong>
                    </td>

                    <td>{district.loans}</td>

                    <td>{currency(district.disbursed)}</td>

                    <td>{currency(district.collected)}</td>

                    <td>{currency(district.outstanding)}</td>
                  </tr>
                ))}

                {report.districtPerformance.length === 0 && (
                  <tr>
                    <td colSpan="5">
                      No district data available.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

        </div>

        <div className="mg-report-agent-summary">
          <div>
            <span>Active District Agents</span>
            <strong>{report.activeAgents}</strong>
            <small>Currently active agent accounts</small>
          </div>

          <div>
            <span>Total Loan Records</span>
            <strong>{loans.length}</strong>
            <small>Across all recorded loan statuses</small>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}

export default AdminReports;

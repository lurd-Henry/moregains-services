import { useMemo, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout.jsx";

import {
  initialAdminAuditLogs,
  auditCategories,
  formatAuditDate,
} from "../../data/adminAuditLogs";

const STORAGE_KEY = "moregains_admin_audit_logs";

function getAuditLogs() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      return JSON.parse(saved);
    }
  } catch (error) {
    console.error("Could not load audit logs:", error);
  }

  return initialAdminAuditLogs;
}

function AuditLogs() {
  const [logs, setLogs] = useState(getAuditLogs);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [status, setStatus] = useState("All Statuses");
  const [selectedLog, setSelectedLog] = useState(null);

  const filteredLogs = useMemo(() => {
    return logs
      .filter((log) => {
        const query = search.toLowerCase();

        const matchesSearch =
          log.id?.toLowerCase().includes(query) ||
          log.actor?.toLowerCase().includes(query) ||
          log.action?.toLowerCase().includes(query) ||
          log.target?.toLowerCase().includes(query) ||
          log.description?.toLowerCase().includes(query);

        const matchesCategory =
          category === "All Categories" || log.category === category;

        const matchesStatus =
          status === "All Statuses" || log.status === status;

        return matchesSearch && matchesCategory && matchesStatus;
      })
      .sort(
        (a, b) =>
          new Date(b.timestamp).getTime() -
          new Date(a.timestamp).getTime()
      );
  }, [logs, search, category, status]);

  const successfulCount = logs.filter(
    (log) => log.status === "Successful"
  ).length;

  const failedCount = logs.filter(
    (log) => log.status === "Failed"
  ).length;

  const blockedCount = logs.filter(
    (log) => log.status === "Blocked"
  ).length;

  const exportCSV = () => {
    const headers = [
      "Log ID",
      "Actor",
      "Role",
      "Action",
      "Category",
      "Target",
      "Description",
      "Status",
      "IP Address",
      "Timestamp",
    ];

    const rows = filteredLogs.map((log) => [
      log.id,
      log.actor,
      log.role,
      log.action,
      log.category,
      log.target,
      log.description,
      log.status,
      log.ipAddress,
      formatAuditDate(log.timestamp),
    ]);

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csv = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "moregains-audit-logs.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const getStatusClass = (value) => {
    if (value === "Successful") return "success";
    if (value === "Failed") return "danger";
    if (value === "Blocked") return "warning";

    return "neutral";
  };

  return (
    <DashboardLayout role="admin">
      <div className="mg-admin-audit-page">

        <div className="mg-admin-audit-header">
          <div>
            <span className="mg-admin-audit-eyebrow">
              ADMINISTRATION
            </span>

            <h1>Audit Logs</h1>

            <p>
              Monitor administrative activities, financial operations,
              account changes and security events across Moregains.
            </p>
          </div>

          <button
            className="mg-admin-audit-export"
            onClick={exportCSV}
          >
            ↓ Export CSV
          </button>
        </div>

        <div className="mg-admin-audit-notice">
          <span>🔒</span>

          <div>
            <strong>Activity monitoring</strong>
            <p>
              Audit records should be preserved for accountability.
              In the production system, administrators will not be
              allowed to edit or delete historical audit records.
            </p>
          </div>
        </div>

        <div className="mg-admin-audit-stats">

          <div className="mg-admin-audit-stat">
            <span>Total Events</span>
            <strong>{logs.length}</strong>
            <small>Recorded activities</small>
          </div>

          <div className="mg-admin-audit-stat">
            <span>Successful</span>
            <strong>{successfulCount}</strong>
            <small>Completed actions</small>
          </div>

          <div className="mg-admin-audit-stat">
            <span>Failed</span>
            <strong>{failedCount}</strong>
            <small>Unsuccessful actions</small>
          </div>

          <div className="mg-admin-audit-stat">
            <span>Blocked</span>
            <strong>{blockedCount}</strong>
            <small>Security events</small>
          </div>

        </div>

        <div className="mg-admin-audit-toolbar">

          <div className="mg-admin-audit-search">
            <span>⌕</span>

            <input
              type="search"
              placeholder="Search ID, user, action or target..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            {auditCategories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option>All Statuses</option>
            <option>Successful</option>
            <option>Failed</option>
            <option>Blocked</option>
          </select>

        </div>

        <div className="mg-admin-audit-table-card">

          <div className="mg-admin-audit-table-heading">
            <div>
              <h2>Activity History</h2>
              <p>
                Showing {filteredLogs.length} of {logs.length} records
              </p>
            </div>
          </div>

          <div className="mg-admin-audit-table-wrap">
            <table className="mg-admin-audit-table">
              <thead>
                <tr>
                  <th>EVENT</th>
                  <th>ACTOR</th>
                  <th>CATEGORY</th>
                  <th>STATUS</th>
                  <th>DATE & TIME</th>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                {filteredLogs.length > 0 ? (
                  filteredLogs.map((log) => (
                    <tr key={log.id}>
                      <td>
                        <div className="mg-admin-audit-event">
                          <strong>{log.action}</strong>
                          <span>{log.id}</span>
                        </div>
                      </td>

                      <td>
                        <div className="mg-admin-audit-actor">
                          <strong>{log.actor}</strong>
                          <span>{log.role}</span>
                        </div>
                      </td>

                      <td>
                        <span className="mg-admin-audit-category">
                          {log.category}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`mg-admin-audit-status ${getStatusClass(
                            log.status
                          )}`}
                        >
                          {log.status}
                        </span>
                      </td>

                      <td>
                        <span className="mg-admin-audit-date">
                          {formatAuditDate(log.timestamp)}
                        </span>
                      </td>

                      <td>
                        <button
                          className="mg-admin-audit-view"
                          onClick={() => setSelectedLog(log)}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6">
                      <div className="mg-admin-audit-empty">
                        <span>⌕</span>
                        <strong>No audit records found</strong>
                        <p>
                          Try changing your search or filter settings.
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

        </div>

        {selectedLog && (
          <div
            className="mg-admin-audit-overlay"
            onClick={() => setSelectedLog(null)}
          >
            <div
              className="mg-admin-audit-modal"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="mg-admin-audit-modal-header">
                <div>
                  <span>EVENT DETAILS</span>
                  <h2>{selectedLog.action}</h2>
                </div>

                <button
                  onClick={() => setSelectedLog(null)}
                  aria-label="Close details"
                >
                  ×
                </button>
              </div>

              <div className="mg-admin-audit-modal-body">

                <div className="mg-admin-audit-detail">
                  <span>Log ID</span>
                  <strong>{selectedLog.id}</strong>
                </div>

                <div className="mg-admin-audit-detail">
                  <span>Actor</span>
                  <strong>{selectedLog.actor}</strong>
                </div>

                <div className="mg-admin-audit-detail">
                  <span>Role</span>
                  <strong>{selectedLog.role}</strong>
                </div>

                <div className="mg-admin-audit-detail">
                  <span>Category</span>
                  <strong>{selectedLog.category}</strong>
                </div>

                <div className="mg-admin-audit-detail">
                  <span>Target</span>
                  <strong>{selectedLog.target}</strong>
                </div>

                <div className="mg-admin-audit-detail">
                  <span>Status</span>
                  <strong
                    className={`mg-admin-audit-status ${getStatusClass(
                      selectedLog.status
                    )}`}
                  >
                    {selectedLog.status}
                  </strong>
                </div>

                <div className="mg-admin-audit-detail">
                  <span>IP Address</span>
                  <strong>{selectedLog.ipAddress}</strong>
                </div>

                <div className="mg-admin-audit-detail">
                  <span>Date & Time</span>
                  <strong>
                    {formatAuditDate(selectedLog.timestamp)}
                  </strong>
                </div>

                <div className="mg-admin-audit-description">
                  <span>Description</span>
                  <p>{selectedLog.description}</p>
                </div>

              </div>

              <button
                className="mg-admin-audit-close"
                onClick={() => setSelectedLog(null)}
              >
                Close Details
              </button>
            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
}

export default AuditLogs;

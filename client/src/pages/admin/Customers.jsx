import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Users,
  UserCheck,
  UserX,
  ShieldCheck,
  Eye,
  X,
  Phone,
  Mail,
  MapPin,
  Store,
  CalendarDays,
  Wallet,
  FileText,
  ChevronRight,
  Download,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout.jsx";

import {
  initialAdminCustomers,
  formatAdminCurrency,
  formatAdminDate,
} from "../../data/adminCustomers.js";

const STORAGE_KEY = "moregains_admin_customers";

function AdminCustomers() {
  const [customers, setCustomers] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : initialAdminCustomers;
    } catch {
      return initialAdminCustomers;
    }
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [verificationFilter, setVerificationFilter] = useState("All");
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(customers));
  }, [customers]);

  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      const query = search.toLowerCase();

      const matchesSearch = [
        customer.id,
        customer.name,
        customer.email,
        customer.phone,
        customer.business,
        customer.district,
      ].some((value) => String(value || "").toLowerCase().includes(query));

      const matchesStatus =
        statusFilter === "All" || customer.status === statusFilter;

      const matchesVerification =
        verificationFilter === "All" ||
        customer.verification === verificationFilter;

      return matchesSearch && matchesStatus && matchesVerification;
    });
  }, [customers, search, statusFilter, verificationFilter]);

  const activeCount = customers.filter((c) => c.status === "Active").length;
  const pendingCount = customers.filter((c) => c.status === "Pending").length;
  const suspendedCount = customers.filter((c) => c.status === "Suspended").length;
  const verifiedCount = customers.filter(
    (c) => c.verification === "Verified"
  ).length;

  const updateCustomerStatus = (customerId, newStatus) => {
    const confirmed = window.confirm(
      `Are you sure you want to ${newStatus.toLowerCase()} this customer account?`
    );

    if (!confirmed) return;

    setCustomers((previous) =>
      previous.map((customer) =>
        customer.id === customerId
          ? { ...customer, status: newStatus }
          : customer
      )
    );

    setSelectedCustomer((previous) =>
      previous?.id === customerId
        ? { ...previous, status: newStatus }
        : previous
    );
  };

  const exportCustomers = () => {
    const headers = [
      "Customer ID",
      "Name",
      "Email",
      "Phone",
      "Business",
      "District",
      "Status",
      "Verification",
      "Joined",
    ];

    const rows = filteredCustomers.map((customer) => [
      customer.id,
      customer.name,
      customer.email,
      customer.phone,
      customer.business,
      customer.district,
      customer.status,
      customer.verification,
      customer.joined,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "moregains-customers.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout activePage="Customers" role="admin">
      <div className="mg-admin-customers">

        {/* Heading */}
        <div className="mg-admin-page-heading">
          <div>
            <span className="mg-admin-eyebrow">CUSTOMER MANAGEMENT</span>
            <h1>Customers</h1>
            <p>
              View, review and manage customer accounts across Moregains.
            </p>
          </div>

          <button
            className="mg-admin-export-btn"
            onClick={exportCustomers}
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>

        {/* Statistics */}
        <div className="mg-admin-customer-stats">
          <div className="mg-admin-customer-stat">
            <span className="mg-admin-customer-stat-icon">
              <Users size={20} />
            </span>
            <div>
              <small>Total Customers</small>
              <strong>{customers.length.toLocaleString()}</strong>
            </div>
          </div>

          <div className="mg-admin-customer-stat">
            <span className="mg-admin-customer-stat-icon green">
              <UserCheck size={20} />
            </span>
            <div>
              <small>Active Accounts</small>
              <strong>{activeCount}</strong>
            </div>
          </div>

          <div className="mg-admin-customer-stat">
            <span className="mg-admin-customer-stat-icon orange">
              <ShieldCheck size={20} />
            </span>
            <div>
              <small>Pending Accounts</small>
              <strong>{pendingCount}</strong>
            </div>
          </div>

          <div className="mg-admin-customer-stat">
            <span className="mg-admin-customer-stat-icon red">
              <UserX size={20} />
            </span>
            <div>
              <small>Suspended Accounts</small>
              <strong>{suspendedCount}</strong>
            </div>
          </div>
        </div>

        {/* Verification summary */}
        <div className="mg-admin-customer-verification">
          <div>
            <span className="mg-admin-verification-icon">
              <ShieldCheck size={21} />
            </span>
            <div>
              <strong>Customer verification</strong>
              <p>{verifiedCount} of {customers.length} customers verified</p>
            </div>
          </div>

          <span className="mg-admin-verification-progress">
            <span
              style={{
                width: `${customers.length ? (verifiedCount / customers.length) * 100 : 0}%`,
              }}
            />
          </span>
        </div>

        {/* Filters */}
        <div className="mg-admin-customer-toolbar">
          <div className="mg-admin-customer-search">
            <Search size={18} />
            <input
              type="search"
              placeholder="Search name, ID, phone or business..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All account statuses</option>
            <option value="Active">Active</option>
            <option value="Pending">Pending</option>
            <option value="Suspended">Suspended</option>
          </select>

          <select
            value={verificationFilter}
            onChange={(e) => setVerificationFilter(e.target.value)}
          >
            <option value="All">All verification statuses</option>
            <option value="Verified">Verified</option>
            <option value="Pending">Pending</option>
            <option value="In Review">In Review</option>
          </select>
        </div>

        {/* Customer table */}
        <div className="mg-admin-customer-table-card">
          <div className="mg-admin-customer-table-heading">
            <div>
              <h2>Customer directory</h2>
              <p>
                Showing {filteredCustomers.length} of {customers.length} customers
              </p>
            </div>
          </div>

          <div className="mg-admin-table-wrapper">
            <table className="mg-admin-table mg-admin-customer-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Business</th>
                  <th>District</th>
                  <th>Joined</th>
                  <th>Verification</th>
                  <th>Account Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id}>
                    <td>
                      <div className="mg-admin-customer-identity">
                        <span>
                          {customer.name
                            .split(" ")
                            .map((word) => word[0])
                            .join("")
                            .slice(0, 2)}
                        </span>

                        <div>
                          <strong>{customer.name}</strong>
                          <small>{customer.id}</small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <strong>{customer.business}</strong>
                      <small>{customer.category}</small>
                    </td>

                    <td>{customer.district}</td>

                    <td>{formatAdminDate(customer.joined)}</td>

                    <td>
                      <span className={`mg-admin-customer-badge ${customer.verification.toLowerCase().replaceAll(" ", "-")}`}>
                        {customer.verification}
                      </span>
                    </td>

                    <td>
                      <span className={`mg-admin-customer-badge ${customer.status.toLowerCase()}`}>
                        {customer.status}
                      </span>
                    </td>

                    <td>
                      <button
                        className="mg-admin-customer-view"
                        onClick={() => setSelectedCustomer(customer)}
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredCustomers.length === 0 && (
                  <tr>
                    <td colSpan="7">
                      <div className="mg-admin-customer-empty">
                        <Users size={30} />
                        <strong>No customers found</strong>
                        <p>Try changing your search or filters.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Customer details modal */}
        {selectedCustomer && (
          <div
            className="mg-admin-customer-modal-overlay"
            onClick={() => setSelectedCustomer(null)}
          >
            <div
              className="mg-admin-customer-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mg-admin-customer-modal-header">
                <div>
                  <span className="mg-admin-eyebrow">CUSTOMER RECORD</span>
                  <h2>Customer details</h2>
                </div>

                <button
                  onClick={() => setSelectedCustomer(null)}
                  aria-label="Close"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="mg-admin-customer-modal-profile">
                <div className="mg-admin-customer-large-avatar">
                  {selectedCustomer.name
                    .split(" ")
                    .map((word) => word[0])
                    .join("")
                    .slice(0, 2)}
                </div>

                <div>
                  <h3>{selectedCustomer.name}</h3>
                  <p>{selectedCustomer.id}</p>
                  <span className={`mg-admin-customer-badge ${selectedCustomer.status.toLowerCase()}`}>
                    {selectedCustomer.status}
                  </span>
                </div>
              </div>

              <div className="mg-admin-customer-detail-grid">
                <div>
                  <Mail size={16} />
                  <span>Email</span>
                  <strong>{selectedCustomer.email}</strong>
                </div>

                <div>
                  <Phone size={16} />
                  <span>Phone</span>
                  <strong>{selectedCustomer.phone}</strong>
                </div>

                <div>
                  <Store size={16} />
                  <span>Business</span>
                  <strong>{selectedCustomer.business}</strong>
                </div>

                <div>
                  <MapPin size={16} />
                  <span>District</span>
                  <strong>{selectedCustomer.district}</strong>
                </div>

                <div>
                  <CalendarDays size={16} />
                  <span>Registration date</span>
                  <strong>{formatAdminDate(selectedCustomer.joined)}</strong>
                </div>

                <div>
                  <ShieldCheck size={16} />
                  <span>Verification</span>
                  <strong>{selectedCustomer.verification}</strong>
                </div>

                <div>
                  <FileText size={16} />
                  <span>Applications</span>
                  <strong>{selectedCustomer.applications}</strong>
                </div>

                <div>
                  <Wallet size={16} />
                  <span>Active loans</span>
                  <strong>{selectedCustomer.activeLoans}</strong>
                </div>
              </div>

              <div className="mg-admin-customer-financial">
                <div>
                  <span>Total borrowed</span>
                  <strong>{formatAdminCurrency(selectedCustomer.totalBorrowed)}</strong>
                </div>

                <div>
                  <span>Outstanding balance</span>
                  <strong>{formatAdminCurrency(selectedCustomer.outstandingBalance)}</strong>
                </div>
              </div>

              <div className="mg-admin-customer-address">
                <MapPin size={17} />
                <div>
                  <span>Business address</span>
                  <strong>{selectedCustomer.address}</strong>
                </div>
              </div>

              <div className="mg-admin-customer-modal-actions">
                {selectedCustomer.status !== "Suspended" ? (
                  <button
                    className="mg-admin-suspend-btn"
                    onClick={() =>
                      updateCustomerStatus(selectedCustomer.id, "Suspended")
                    }
                  >
                    <UserX size={16} />
                    Suspend account
                  </button>
                ) : (
                  <button
                    className="mg-admin-activate-btn"
                    onClick={() =>
                      updateCustomerStatus(selectedCustomer.id, "Active")
                    }
                  >
                    <UserCheck size={16} />
                    Activate account
                  </button>
                )}

                <button
                  className="mg-admin-customer-close-btn"
                  onClick={() => setSelectedCustomer(null)}
                >
                  Close
                </button>
              </div>

            </div>
          </div>
        )}

        <div className="mg-admin-demo-notice">
          <strong>Demo environment:</strong> Customer records and account
          status changes are sample data stored locally in this browser.
          No real customer accounts are being modified.
        </div>

      </div>
    </DashboardLayout>
  );
}

export default AdminCustomers;

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout.jsx";
import {
  agentCustomers,
  formatAgentCurrency,
} from "../../data/agentCustomers";

function Customers() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");

  const filteredCustomers = useMemo(() => {
    return agentCustomers.filter((customer) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        customer.name.toLowerCase().includes(searchValue) ||
        customer.id.toLowerCase().includes(searchValue) ||
        customer.business.name.toLowerCase().includes(searchValue) ||
        customer.application.id.toLowerCase().includes(searchValue);

      const matchesStatus =
        status === "All" ||
        customer.verificationStatus === status;

      return matchesSearch && matchesStatus;
    });
  }, [search, status]);

  const totalCustomers = agentCustomers.length;

  const pendingVerification = agentCustomers.filter(
    (customer) =>
      customer.verificationStatus === "Pending" ||
      customer.verificationStatus === "In Progress"
  ).length;

  const verifiedCustomers = agentCustomers.filter(
    (customer) => customer.verificationStatus === "Verified"
  ).length;

  const needsReview = agentCustomers.filter(
    (customer) => customer.verificationStatus === "Needs Review"
  ).length;

  return (
    <DashboardLayout
      activePage="Customers"
      role="agent"
      user={{
        name: "Michael Adeyemi",
        role: "District Agent",
      }}
    >
      <div className="mg-agent-page">

        <div className="mg-page-heading">
          <div>
            <span className="mg-eyebrow">CUSTOMER MANAGEMENT</span>

            <h1>My Customers</h1>

            <p>
              Manage customers assigned to your district and continue their
              verification journey.
            </p>
          </div>

          <div className="mg-agent-district-badge">
            <span>District</span>
            <strong>Abule Egba</strong>
          </div>
        </div>

        <div className="mg-agent-stat-grid">

          <div className="mg-agent-stat-card">
            <span className="mg-agent-stat-label">
              Assigned Customers
            </span>

            <strong>{totalCustomers}</strong>

            <span className="mg-agent-stat-note">
              Customers in your district
            </span>
          </div>

          <div className="mg-agent-stat-card">
            <span className="mg-agent-stat-label">
              Pending Verification
            </span>

            <strong>{pendingVerification}</strong>

            <span className="mg-agent-stat-note">
              Require your attention
            </span>
          </div>

          <div className="mg-agent-stat-card">
            <span className="mg-agent-stat-label">
              Verified
            </span>

            <strong>{verifiedCustomers}</strong>

            <span className="mg-agent-stat-note">
              Verification completed
            </span>
          </div>

          <div className="mg-agent-stat-card">
            <span className="mg-agent-stat-label">
              Needs Review
            </span>

            <strong>{needsReview}</strong>

            <span className="mg-agent-stat-note">
              Require further checks
            </span>
          </div>

        </div>

        <section className="mg-agent-card">

          <div className="mg-agent-card-header">
            <div>
              <h2>Customer Directory</h2>

              <p>
                Search and manage customers assigned to you.
              </p>
            </div>

            <span className="mg-agent-count">
              {filteredCustomers.length} customers
            </span>
          </div>

          <div className="mg-agent-filters">

            <div className="mg-agent-search">
              <span>⌕</span>

              <input
                type="text"
                placeholder="Search name, customer ID or application..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="All">All verification statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Verified">Verified</option>
              <option value="Needs Review">Needs Review</option>
            </select>

          </div>

          <div className="mg-agent-customer-list">

            {filteredCustomers.length === 0 ? (
              <div className="mg-agent-empty">
                <div className="mg-agent-empty-icon">⌕</div>

                <h3>No customers found</h3>

                <p>
                  Try changing your search or verification filter.
                </p>
              </div>
            ) : (
              filteredCustomers.map((customer) => (
                <div
                  className="mg-agent-customer-row"
                  key={customer.id}
                >

                  <div className="mg-agent-customer-main">

                    <div className="mg-agent-avatar">
                      {customer.name
                        .split(" ")
                        .map((part) => part[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>

                    <div>
                      <h3>{customer.name}</h3>

                      <span className="mg-agent-customer-id">
                        {customer.id}
                      </span>

                      <p>
                        {customer.business.name}
                      </p>
                    </div>

                  </div>

                  <div className="mg-agent-customer-business">
                    <span>Business</span>

                    <strong>
                      {customer.business.category}
                    </strong>

                    <small>
                      {customer.business.yearsOperating} years operating
                    </small>
                  </div>

                  <div className="mg-agent-customer-loan">
                    <span>Loan Application</span>

                    <strong>
                      {formatAgentCurrency(
                        customer.application.amount
                      )}
                    </strong>

                    <small>
                      {customer.application.status}
                    </small>
                  </div>

                  <div className="mg-agent-customer-status">
                    <span
                      className={`mg-agent-status mg-agent-status-${customer.verificationStatus
                        .toLowerCase()
                        .replace(/\s+/g, "-")}`}
                    >
                      {customer.verificationStatus}
                    </span>

                    <Link
                      to={`/agent/customers/${customer.id}`}
                      className="mg-agent-view-button"
                    >
                      View customer
                    </Link>
                  </div>

                </div>
              ))
            )}

          </div>

        </section>

      </div>
    </DashboardLayout>
  );
}

export default Customers;

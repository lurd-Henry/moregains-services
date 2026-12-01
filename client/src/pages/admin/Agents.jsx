import { useEffect, useMemo, useState } from "react";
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
  CalendarDays,
  ClipboardCheck,
  BriefcaseBusiness,
  Download,
  UserCog,
  Save,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout.jsx";

import {
  initialAdminAgents,
  adminAgentDistricts,
  formatAgentDate,
} from "../../data/adminAgents.js";

const STORAGE_KEY = "moregains_admin_agents";

function Agents() {
  const [agents, setAgents] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : initialAdminAgents;
    } catch {
      return initialAdminAgents;
    }
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [districtFilter, setDistrictFilter] = useState("All");
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [editingDistrict, setEditingDistrict] = useState(false);
  const [newDistrict, setNewDistrict] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(agents));
  }, [agents]);

  const filteredAgents = useMemo(() => {
    return agents.filter((agent) => {
      const query = search.toLowerCase();

      const matchesSearch = [
        agent.id,
        agent.name,
        agent.email,
        agent.phone,
        agent.district,
      ].some((value) =>
        String(value || "").toLowerCase().includes(query)
      );

      const matchesStatus =
        statusFilter === "All" || agent.status === statusFilter;

      const matchesDistrict =
        districtFilter === "All" || agent.district === districtFilter;

      return matchesSearch && matchesStatus && matchesDistrict;
    });
  }, [agents, search, statusFilter, districtFilter]);

  const activeCount = agents.filter((a) => a.status === "Active").length;
  const pendingCount = agents.filter((a) => a.status === "Pending").length;
  const suspendedCount = agents.filter((a) => a.status === "Suspended").length;
  const verifiedCount = agents.filter(
    (a) => a.verification === "Verified"
  ).length;

  const updateAgent = (agentId, updates) => {
    setAgents((previous) =>
      previous.map((agent) =>
        agent.id === agentId ? { ...agent, ...updates } : agent
      )
    );

    setSelectedAgent((previous) =>
      previous?.id === agentId
        ? { ...previous, ...updates }
        : previous
    );
  };

  const changeStatus = (agent, newStatus) => {
    const confirmed = window.confirm(
      `Are you sure you want to change ${agent.name}'s status to ${newStatus}?`
    );

    if (!confirmed) return;

    updateAgent(agent.id, { status: newStatus });
  };

  const saveDistrict = () => {
    if (!newDistrict) {
      alert("Please select a district.");
      return;
    }

    updateAgent(selectedAgent.id, {
      district: newDistrict,
    });

    setEditingDistrict(false);
  };

  const exportAgents = () => {
    const headers = [
      "Agent ID",
      "Name",
      "Email",
      "Phone",
      "District",
      "Status",
      "Verification",
      "Customers",
      "Visits",
    ];

    const rows = filteredAgents.map((agent) => [
      agent.id,
      agent.name,
      agent.email,
      agent.phone,
      agent.district,
      agent.status,
      agent.verification,
      agent.customers,
      agent.visits,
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
    link.download = "moregains-agents.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout activePage="Agents" role="admin">
      <div className="mg-admin-agents">

        <div className="mg-admin-page-heading">
          <div>
            <span className="mg-admin-eyebrow">WORKFORCE MANAGEMENT</span>
            <h1>Agents</h1>
            <p>
              Manage field agents, district assignments and account access.
            </p>
          </div>

          <button
            className="mg-admin-export-btn"
            onClick={exportAgents}
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>

        {/* Statistics */}
        <div className="mg-admin-agent-stats">

          <div className="mg-admin-customer-stat">
            <span className="mg-admin-customer-stat-icon">
              <Users size={20} />
            </span>
            <div>
              <small>Total Agents</small>
              <strong>{agents.length}</strong>
            </div>
          </div>

          <div className="mg-admin-customer-stat">
            <span className="mg-admin-customer-stat-icon green">
              <UserCheck size={20} />
            </span>
            <div>
              <small>Active Agents</small>
              <strong>{activeCount}</strong>
            </div>
          </div>

          <div className="mg-admin-customer-stat">
            <span className="mg-admin-customer-stat-icon orange">
              <ShieldCheck size={20} />
            </span>
            <div>
              <small>Pending Approval</small>
              <strong>{pendingCount}</strong>
            </div>
          </div>

          <div className="mg-admin-customer-stat">
            <span className="mg-admin-customer-stat-icon red">
              <UserX size={20} />
            </span>
            <div>
              <small>Suspended Agents</small>
              <strong>{suspendedCount}</strong>
            </div>
          </div>

        </div>

        {/* Verification summary */}
        <div className="mg-admin-agent-verification">
          <div>
            <ShieldCheck size={22} />
            <div>
              <strong>Agent verification</strong>
              <p>
                {verifiedCount} of {agents.length} agents verified
              </p>
            </div>
          </div>

          <div className="mg-admin-agent-progress">
            <span
              style={{
                width: `${agents.length ? (verifiedCount / agents.length) * 100 : 0}%`,
              }}
            />
          </div>
        </div>

        {/* Filters */}
        <div className="mg-admin-customer-toolbar">

          <div className="mg-admin-customer-search">
            <Search size={18} />

            <input
              type="search"
              placeholder="Search agent name, ID, phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All statuses</option>
            <option value="Active">Active</option>
            <option value="Pending">Pending</option>
            <option value="Suspended">Suspended</option>
          </select>

          <select
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
          >
            <option value="All">All districts</option>

            {adminAgentDistricts.map((district) => (
              <option key={district} value={district}>
                {district}
              </option>
            ))}
          </select>

        </div>

        {/* Agent directory */}
        <div className="mg-admin-customer-table-card">

          <div className="mg-admin-customer-table-heading">
            <div>
              <h2>Agent directory</h2>
              <p>
                Showing {filteredAgents.length} of {agents.length} agents
              </p>
            </div>
          </div>

          <div className="mg-admin-table-wrapper">
            <table className="mg-admin-table mg-admin-agent-table">

              <thead>
                <tr>
                  <th>Agent</th>
                  <th>District</th>
                  <th>Customers</th>
                  <th>Field Visits</th>
                  <th>Verification</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredAgents.map((agent) => (
                  <tr key={agent.id}>

                    <td>
                      <div className="mg-admin-customer-identity">
                        <span>
                          {agent.name
                            .split(" ")
                            .map((word) => word[0])
                            .join("")
                            .slice(0, 2)}
                        </span>

                        <div>
                          <strong>{agent.name}</strong>
                          <small>{agent.id}</small>
                        </div>
                      </div>
                    </td>

                    <td>{agent.district}</td>

                    <td>{agent.customers}</td>

                    <td>{agent.visits}</td>

                    <td>
                      <span
                        className={`mg-admin-customer-badge ${agent.verification.toLowerCase()}`}
                      >
                        {agent.verification}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`mg-admin-customer-badge ${agent.status.toLowerCase()}`}
                      >
                        {agent.status}
                      </span>
                    </td>

                    <td>
                      <button
                        className="mg-admin-customer-view"
                        onClick={() => {
                          setSelectedAgent(agent);
                          setEditingDistrict(false);
                          setNewDistrict(agent.district);
                        }}
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>

                  </tr>
                ))}

                {filteredAgents.length === 0 && (
                  <tr>
                    <td colSpan="7">
                      <div className="mg-admin-customer-empty">
                        <Users size={30} />
                        <strong>No agents found</strong>
                        <p>Try changing your search or filters.</p>
                      </div>
                    </td>
                  </tr>
                )}

              </tbody>
            </table>
          </div>
        </div>

        {/* Agent details */}
        {selectedAgent && (
          <div
            className="mg-admin-customer-modal-overlay"
            onClick={() => setSelectedAgent(null)}
          >
            <div
              className="mg-admin-agent-modal"
              onClick={(e) => e.stopPropagation()}
            >

              <div className="mg-admin-customer-modal-header">
                <div>
                  <span className="mg-admin-eyebrow">AGENT RECORD</span>
                  <h2>Agent details</h2>
                </div>

                <button
                  onClick={() => setSelectedAgent(null)}
                  aria-label="Close"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="mg-admin-customer-modal-profile">
                <div className="mg-admin-customer-large-avatar">
                  {selectedAgent.name
                    .split(" ")
                    .map((word) => word[0])
                    .join("")
                    .slice(0, 2)}
                </div>

                <div>
                  <h3>{selectedAgent.name}</h3>
                  <p>{selectedAgent.id}</p>

                  <span
                    className={`mg-admin-customer-badge ${selectedAgent.status.toLowerCase()}`}
                  >
                    {selectedAgent.status}
                  </span>
                </div>
              </div>

              <div className="mg-admin-agent-detail-grid">

                <div>
                  <Mail size={16} />
                  <span>Email</span>
                  <strong>{selectedAgent.email}</strong>
                </div>

                <div>
                  <Phone size={16} />
                  <span>Phone</span>
                  <strong>{selectedAgent.phone}</strong>
                </div>

                <div>
                  <MapPin size={16} />
                  <span>District</span>
                  <strong>{selectedAgent.district}</strong>
                </div>

                <div>
                  <BriefcaseBusiness size={16} />
                  <span>Position</span>
                  <strong>{selectedAgent.role}</strong>
                </div>

                <div>
                  <CalendarDays size={16} />
                  <span>Joined</span>
                  <strong>{formatAgentDate(selectedAgent.joined)}</strong>
                </div>

                <div>
                  <ShieldCheck size={16} />
                  <span>Verification</span>
                  <strong>{selectedAgent.verification}</strong>
                </div>

                <div>
                  <UserCog size={16} />
                  <span>Supervisor</span>
                  <strong>{selectedAgent.supervisor}</strong>
                </div>

                <div>
                  <ClipboardCheck size={16} />
                  <span>Approved loans</span>
                  <strong>{selectedAgent.approvedLoans}</strong>
                </div>

              </div>

              {/* Performance */}
              <div className="mg-admin-agent-performance">
                <h3>Performance overview</h3>

                <div>
                  <span>Assigned customers</span>
                  <strong>{selectedAgent.customers}</strong>
                </div>

                <div>
                  <span>Field visits</span>
                  <strong>{selectedAgent.visits}</strong>
                </div>

                <div>
                  <span>Assessments completed</span>
                  <strong>{selectedAgent.assessments}</strong>
                </div>

                <div>
                  <span>Recommendations submitted</span>
                  <strong>{selectedAgent.recommendations}</strong>
                </div>
              </div>

              {/* District assignment */}
              <div className="mg-admin-agent-assignment">
                <div>
                  <h3>District assignment</h3>
                  <p>Manage the agent's assigned operating district.</p>
                </div>

                {editingDistrict ? (
                  <div className="mg-admin-agent-district-edit">
                    <select
                      value={newDistrict}
                      onChange={(e) => setNewDistrict(e.target.value)}
                    >
                      {adminAgentDistricts.map((district) => (
                        <option key={district} value={district}>
                          {district}
                        </option>
                      ))}
                    </select>

                    <button onClick={saveDistrict}>
                      <Save size={15} />
                      Save
                    </button>

                    <button
                      onClick={() => setEditingDistrict(false)}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    className="mg-admin-agent-edit-district"
                    onClick={() => setEditingDistrict(true)}
                  >
                    <MapPin size={15} />
                    Change district
                  </button>
                )}
              </div>

              {/* Account actions */}
              <div className="mg-admin-customer-modal-actions">

                {selectedAgent.status !== "Active" && (
                  <button
                    className="mg-admin-activate-btn"
                    onClick={() => changeStatus(selectedAgent, "Active")}
                  >
                    <UserCheck size={16} />
                    Activate
                  </button>
                )}

                {selectedAgent.status === "Active" && (
                  <button
                    className="mg-admin-suspend-btn"
                    onClick={() => changeStatus(selectedAgent, "Suspended")}
                  >
                    <UserX size={16} />
                    Suspend
                  </button>
                )}

                {selectedAgent.status === "Suspended" && (
                  <button
                    className="mg-admin-activate-btn"
                    onClick={() => changeStatus(selectedAgent, "Pending")}
                  >
                    Reactivate as pending
                  </button>
                )}

                <button
                  className="mg-admin-customer-close-btn"
                  onClick={() => setSelectedAgent(null)}
                >
                  Close
                </button>

              </div>

            </div>
          </div>
        )}

        <div className="mg-admin-demo-notice">
          <strong>Demo environment:</strong> Agent records, account changes
          and district assignments are stored locally in this browser.
          They do not modify real agent access or permissions.
        </div>

      </div>
    </DashboardLayout>
  );
}

export default Agents;

import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout.jsx";

import {
  initialAdminDistricts,
  formatDistrictDate
} from "../../data/adminDistricts";

import { initialAdminAgents } from "../../data/adminAgents";

const STORAGE_KEY = "moregains_admin_districts";

const emptyDistrict = {
  name: "",
  code: "",
  state: "Lagos",
  region: "",
  address: "",
  supervisorId: "",
  status: "Active"
};

const getAgents = () => {
  try {
    const saved = JSON.parse(
      localStorage.getItem("moregains_admin_agents")
    );

    return Array.isArray(saved) ? saved : initialAdminAgents;
  } catch {
    return initialAdminAgents;
  }
};

const getDistricts = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

    return Array.isArray(saved) ? saved : initialAdminDistricts;
  } catch {
    return initialAdminDistricts;
  }
};

const createDistrictId = () => {
  return `MG-DT-${Date.now().toString().slice(-6)}`;
};

export default function Districts() {
  const [districts, setDistricts] = useState(getDistricts);
  const [agents, setAgents] = useState(getAgents);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [editingDistrict, setEditingDistrict] = useState(null);

  const [form, setForm] = useState(emptyDistrict);
  const [error, setError] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(districts));
  }, [districts]);

  const activeCount = districts.filter(
    (district) => district.status === "Active"
  ).length;

  const inactiveCount = districts.filter(
    (district) => district.status === "Inactive"
  ).length;

  const totalCustomers = districts.reduce(
    (sum, district) => sum + Number(district.customers || 0),
    0
  );

  const totalAgents = districts.reduce(
    (sum, district) => sum + Number(district.agents || 0),
    0
  );

  const filteredDistricts = useMemo(() => {
    return districts.filter((district) => {
      const searchMatch = [
        district.name,
        district.code,
        district.state,
        district.region,
        district.supervisor
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const statusMatch =
        statusFilter === "All" ||
        district.status === statusFilter;

      return searchMatch && statusMatch;
    });
  }, [districts, search, statusFilter]);

  const getSupervisorName = (id) => {
    if (!id) return "Unassigned";

    const agent = agents.find((item) => item.id === id);

    return agent?.name || "Unassigned";
  };

  const openCreateForm = () => {
    setEditingDistrict(null);
    setForm(emptyDistrict);
    setError("");
    setShowForm(true);
  };

  const openEditForm = (district) => {
    setEditingDistrict(district);

    setForm({
      name: district.name || "",
      code: district.code || "",
      state: district.state || "",
      region: district.region || "",
      address: district.address || "",
      supervisorId: district.supervisorId || "",
      status: district.status || "Active"
    });

    setError("");
    setSelectedDistrict(null);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingDistrict(null);
    setForm(emptyDistrict);
    setError("");
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    const name = form.name.trim();
    const code = form.code.trim().toUpperCase();

    if (!name || !code || !form.state || !form.region.trim()) {
      setError("Please complete all required fields.");
      return;
    }

    const duplicateName = districts.some(
      (district) =>
        district.name.toLowerCase() === name.toLowerCase() &&
        district.id !== editingDistrict?.id
    );

    const duplicateCode = districts.some(
      (district) =>
        district.code.toLowerCase() === code.toLowerCase() &&
        district.id !== editingDistrict?.id
    );

    if (duplicateName) {
      setError("A district with this name already exists.");
      return;
    }

    if (duplicateCode) {
      setError("This district code is already in use.");
      return;
    }

    const supervisor = agents.find(
      (agent) => agent.id === form.supervisorId
    );

    const districtData = {
      ...form,
      name,
      code,
      region: form.region.trim(),
      address: form.address.trim(),
      supervisorId: supervisor?.id || "",
      supervisor: supervisor?.name || "Unassigned"
    };

    if (editingDistrict) {
      setDistricts((previous) =>
        previous.map((district) =>
          district.id === editingDistrict.id
            ? { ...district, ...districtData }
            : district
        )
      );
    } else {
      setDistricts((previous) => [
        {
          id: createDistrictId(),
          ...districtData,
          agents: 0,
          customers: 0,
          applications: 0,
          activeLoans: 0,
          createdAt: new Date().toISOString().slice(0, 10)
        },
        ...previous
      ]);
    }

    closeForm();
  };

  const toggleDistrictStatus = (district) => {
    const nextStatus =
      district.status === "Active" ? "Inactive" : "Active";

    if (
      nextStatus === "Inactive" &&
      (district.agents > 0 || district.customers > 0)
    ) {
      const confirmed = window.confirm(
        "This district currently has agents or customers assigned. Deactivating it may affect operations. Continue?"
      );

      if (!confirmed) return;
    }

    setDistricts((previous) =>
      previous.map((item) =>
        item.id === district.id
          ? { ...item, status: nextStatus }
          : item
      )
    );

    setSelectedDistrict(null);
  };

  const exportDistricts = () => {
    const headers = [
      "District ID",
      "District",
      "Code",
      "State",
      "Region",
      "Supervisor",
      "Status",
      "Agents",
      "Customers",
      "Applications",
      "Active Loans"
    ];

    const rows = filteredDistricts.map((district) => [
      district.id,
      district.name,
      district.code,
      district.state,
      district.region,
      district.supervisor,
      district.status,
      district.agents,
      district.customers,
      district.applications,
      district.activeLoans
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "moregains-districts.csv";
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <DashboardLayout role="admin">
      <div className="mg-admin-districts">

        <div className="mg-admin-districts-header">
          <div>
            <span className="mg-admin-districts-eyebrow">
              ADMINISTRATION
            </span>

            <h1>District Management</h1>

            <p>
              Organise your operational areas and manage district
              assignments.
            </p>
          </div>

          <div className="mg-admin-districts-header-actions">
            <button
              className="mg-admin-districts-export"
              onClick={exportDistricts}
            >
              ↓ Export CSV
            </button>

            <button
              className="mg-admin-districts-create"
              onClick={openCreateForm}
            >
              + Create District
            </button>
          </div>
        </div>

        {/* Statistics */}

        <div className="mg-admin-districts-stats">

          <div className="mg-admin-district-stat">
            <div className="mg-admin-district-stat-icon">⌖</div>
            <div>
              <span>Total Districts</span>
              <strong>{districts.length}</strong>
              <small>Registered operational areas</small>
            </div>
          </div>

          <div className="mg-admin-district-stat">
            <div className="mg-admin-district-stat-icon">✓</div>
            <div>
              <span>Active Districts</span>
              <strong>{activeCount}</strong>
              <small>Currently operational</small>
            </div>
          </div>

          <div className="mg-admin-district-stat">
            <div className="mg-admin-district-stat-icon">♙</div>
            <div>
              <span>Total Agents</span>
              <strong>{totalAgents}</strong>
              <small>Across all districts</small>
            </div>
          </div>

          <div className="mg-admin-district-stat">
            <div className="mg-admin-district-stat-icon">◎</div>
            <div>
              <span>Total Customers</span>
              <strong>{totalCustomers.toLocaleString()}</strong>
              <small>District customer coverage</small>
            </div>
          </div>

        </div>

        {/* District table */}

        <div className="mg-admin-districts-panel">

          <div className="mg-admin-districts-panel-heading">
            <div>
              <h2>All Districts</h2>
              <p>
                Manage your branches and operational locations.
              </p>
            </div>

            <span className="mg-admin-districts-count">
              {filteredDistricts.length} districts
            </span>
          </div>

          <div className="mg-admin-districts-toolbar">

            <div className="mg-admin-districts-search">
              <span>⌕</span>

              <input
                type="search"
                placeholder="Search district, code or supervisor..."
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
              <option value="Inactive">Inactive</option>
            </select>

          </div>

          <div className="mg-admin-districts-table-wrap">

            <table className="mg-admin-districts-table">
              <thead>
                <tr>
                  <th>District</th>
                  <th>Supervisor</th>
                  <th>Agents</th>
                  <th>Customers</th>
                  <th>Applications</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredDistricts.map((district) => (
                  <tr key={district.id}>

                    <td>
                      <div className="mg-admin-district-name">
                        <div className="mg-admin-district-avatar">
                          {district.code.slice(0, 2)}
                        </div>

                        <div>
                          <strong>{district.name}</strong>
                          <span>
                            {district.code} · {district.state}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="mg-admin-district-supervisor">
                        <strong>
                          {getSupervisorName(district.supervisorId)}
                        </strong>
                        <span>
                          {district.supervisorId || "No supervisor assigned"}
                        </span>
                      </div>
                    </td>

                    <td>{district.agents}</td>
                    <td>{district.customers}</td>
                    <td>{district.applications}</td>

                    <td>
                      <span
                        className={`mg-admin-district-status ${
                          district.status === "Active"
                            ? "active"
                            : "inactive"
                        }`}
                      >
                        {district.status}
                      </span>
                    </td>

                    <td>
                      <button
                        className="mg-admin-district-action"
                        onClick={() => setSelectedDistrict(district)}
                      >
                        Manage
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>

            {filteredDistricts.length === 0 && (
              <div className="mg-admin-districts-empty">
                <div>⌖</div>
                <h3>No districts found</h3>
                <p>
                  Try another search or create a new district.
                </p>
              </div>
            )}

          </div>

          <div className="mg-admin-districts-table-footer">
            <span>
              Showing {filteredDistricts.length} of {districts.length} districts
            </span>

            <span>{inactiveCount} inactive</span>
          </div>

        </div>

        {/* District details modal */}

        {selectedDistrict && (
          <div
            className="mg-admin-district-modal-overlay"
            onClick={() => setSelectedDistrict(null)}
          >
            <div
              className="mg-admin-district-modal"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="mg-admin-district-modal-header">
                <div>
                  <span>DISTRICT DETAILS</span>
                  <h2>{selectedDistrict.name}</h2>
                  <p>{selectedDistrict.id}</p>
                </div>

                <button onClick={() => setSelectedDistrict(null)}>
                  ×
                </button>
              </div>

              <div className="mg-admin-district-detail-grid">

                <div>
                  <span>District Code</span>
                  <strong>{selectedDistrict.code}</strong>
                </div>

                <div>
                  <span>State</span>
                  <strong>{selectedDistrict.state}</strong>
                </div>

                <div>
                  <span>Region</span>
                  <strong>{selectedDistrict.region}</strong>
                </div>

                <div>
                  <span>Supervisor</span>
                  <strong>
                    {getSupervisorName(selectedDistrict.supervisorId)}
                  </strong>
                </div>

                <div>
                  <span>Assigned Agents</span>
                  <strong>{selectedDistrict.agents}</strong>
                </div>

                <div>
                  <span>Customers</span>
                  <strong>{selectedDistrict.customers}</strong>
                </div>

                <div>
                  <span>Applications</span>
                  <strong>{selectedDistrict.applications}</strong>
                </div>

                <div>
                  <span>Active Loans</span>
                  <strong>{selectedDistrict.activeLoans}</strong>
                </div>

                <div>
                  <span>Date Created</span>
                  <strong>
                    {formatDistrictDate(selectedDistrict.createdAt)}
                  </strong>
                </div>

                <div>
                  <span>Status</span>
                  <strong>{selectedDistrict.status}</strong>
                </div>

                <div className="mg-admin-district-detail-full">
                  <span>District Address</span>
                  <strong>{selectedDistrict.address || "Not provided"}</strong>
                </div>

              </div>

              <div className="mg-admin-district-modal-actions">

                <button
                  className="mg-admin-district-edit"
                  onClick={() => openEditForm(selectedDistrict)}
                >
                  Edit District
                </button>

                <button
                  className={
                    selectedDistrict.status === "Active"
                      ? "mg-admin-district-deactivate"
                      : "mg-admin-district-activate"
                  }
                  onClick={() => toggleDistrictStatus(selectedDistrict)}
                >
                  {selectedDistrict.status === "Active"
                    ? "Deactivate District"
                    : "Activate District"}
                </button>

              </div>
            </div>
          </div>
        )}

        {/* Create / Edit form */}

        {showForm && (
          <div
            className="mg-admin-district-modal-overlay"
            onClick={closeForm}
          >
            <div
              className="mg-admin-district-modal mg-admin-district-form-modal"
              onClick={(event) => event.stopPropagation()}
            >

              <div className="mg-admin-district-modal-header">
                <div>
                  <span>DISTRICT CONFIGURATION</span>
                  <h2>
                    {editingDistrict ? "Edit District" : "Create District"}
                  </h2>
                  <p>
                    Configure the district's operational information.
                  </p>
                </div>

                <button onClick={closeForm}>×</button>
              </div>

              <form onSubmit={handleSubmit}>

                <div className="mg-admin-district-form-grid">

                  <label>
                    District Name *
                    <input
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="e.g. Ikorodu"
                    />
                  </label>

                  <label>
                    District Code *
                    <input
                      name="code"
                      value={form.code}
                      onChange={handleChange}
                      placeholder="e.g. IKO"
                    />
                  </label>

                  <label>
                    State *
                    <input
                      name="state"
                      value={form.state}
                      onChange={handleChange}
                      placeholder="e.g. Lagos"
                    />
                  </label>

                  <label>
                    Region *
                    <input
                      name="region"
                      value={form.region}
                      onChange={handleChange}
                      placeholder="e.g. Lagos Mainland"
                    />
                  </label>

                  <label className="mg-admin-district-form-full">
                    District Address
                    <input
                      name="address"
                      value={form.address}
                      onChange={handleChange}
                      placeholder="Enter district location"
                    />
                  </label>

                  <label className="mg-admin-district-form-full">
                    District Supervisor
                    <select
                      name="supervisorId"
                      value={form.supervisorId}
                      onChange={handleChange}
                    >
                      <option value="">Unassigned</option>

                      {agents
                        .filter(
                          (agent) =>
                            agent.status === "Active" ||
                            agent.id === editingDistrict?.supervisorId
                        )
                        .map((agent) => (
                          <option key={agent.id} value={agent.id}>
                            {agent.name} — {agent.district}
                          </option>
                        ))}
                    </select>
                  </label>

                  <label className="mg-admin-district-form-full">
                    District Status
                    <select
                      name="status"
                      value={form.status}
                      onChange={handleChange}
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </label>

                </div>

                {error && (
                  <div className="mg-admin-district-form-error">
                    {error}
                  </div>
                )}

                <div className="mg-admin-district-form-actions">
                  <button
                    type="button"
                    onClick={closeForm}
                    className="mg-admin-district-cancel"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="mg-admin-district-save"
                  >
                    {editingDistrict ? "Save Changes" : "Create District"}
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

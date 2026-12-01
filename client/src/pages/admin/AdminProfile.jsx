import { useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout.jsx";

const STORAGE_KEY = "moregains_admin_profile";

const defaultProfile = {
  firstName: "Henry",
  lastName: "Lawson",
  email: "admin@moregains.com",
  phone: "+234 800 000 0000",
  role: "Super Admin",
  department: "Administration",
  employeeId: "MG-ADM-001",
  location: "Lagos, Nigeria",
  bio: "Managing platform operations and administrative activities.",
};

function getProfile() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...defaultProfile, ...JSON.parse(saved) } : defaultProfile;
  } catch {
    return defaultProfile;
  }
}

function AdminProfile() {
  const [profile, setProfile] = useState(getProfile);
  const [message, setMessage] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
  };

  const handleSave = (event) => {
    event.preventDefault();

    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));

    setMessage("Your profile has been updated successfully.");
  };

  const initials = `${profile.firstName?.[0] || ""}${profile.lastName?.[0] || ""}`;

  return (
    <DashboardLayout role="admin">
      <div className="mg-admin-account-page">

        <div className="mg-admin-account-header">
          <div>
            <span className="mg-admin-account-eyebrow">
              ACCOUNT MANAGEMENT
            </span>
            <h1>My Profile</h1>
            <p>Manage your personal and administrative information.</p>
          </div>
        </div>

        <div className="mg-admin-profile-hero">
          <div className="mg-admin-profile-avatar">
            {initials.toUpperCase()}
          </div>

          <div className="mg-admin-profile-hero-info">
            <h2>{profile.firstName} {profile.lastName}</h2>
            <p>{profile.email}</p>
            <span>{profile.role}</span>
          </div>

          <div className="mg-admin-profile-employee">
            <small>EMPLOYEE ID</small>
            <strong>{profile.employeeId}</strong>
          </div>
        </div>

        <form onSubmit={handleSave}>
          <div className="mg-admin-account-card">
            <div className="mg-admin-account-card-heading">
              <div>
                <h2>Personal Information</h2>
                <p>Update the information associated with your account.</p>
              </div>
            </div>

            <div className="mg-admin-account-form-grid">

              <label>
                First Name
                <input
                  name="firstName"
                  value={profile.firstName}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Last Name
                <input
                  name="lastName"
                  value={profile.lastName}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Email Address
                <input
                  type="email"
                  name="email"
                  value={profile.email}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Phone Number
                <input
                  name="phone"
                  value={profile.phone}
                  onChange={handleChange}
                />
              </label>

              <label>
                Department
                <input
                  name="department"
                  value={profile.department}
                  onChange={handleChange}
                />
              </label>

              <label>
                Location
                <input
                  name="location"
                  value={profile.location}
                  onChange={handleChange}
                />
              </label>

              <label className="mg-admin-account-full">
                About Me
                <textarea
                  name="bio"
                  rows="4"
                  value={profile.bio}
                  onChange={handleChange}
                />
              </label>

            </div>
          </div>

          <div className="mg-admin-account-card">
            <div className="mg-admin-account-card-heading">
              <div>
                <h2>Administrative Information</h2>
                <p>
                  These details describe your assigned administrative access.
                </p>
              </div>
            </div>

            <div className="mg-admin-account-form-grid">

              <label>
                Account Role
                <input value={profile.role} disabled />
              </label>

              <label>
                Employee ID
                <input value={profile.employeeId} disabled />
              </label>

            </div>

            <div className="mg-admin-account-info">
              <span>🔒</span>
              <p>
                Your role and employee ID are managed by the platform.
                They cannot be changed from this profile page.
              </p>
            </div>
          </div>

          {message && (
            <div className="mg-admin-account-success">
              ✓ {message}
            </div>
          )}

          <div className="mg-admin-account-actions">
            <button type="submit">
              Save Changes
            </button>
          </div>

        </form>
      </div>
    </DashboardLayout>
  );
}

export default AdminProfile;

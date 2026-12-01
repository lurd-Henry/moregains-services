import { useEffect, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout.jsx";

const STORAGE_KEY = "moregains_agent_profile";

const defaultProfile = {
  firstName: "Michael",
  lastName: "Adeyemi",
  email: "michael.adeyemi@moregains.com",
  phone: "08031234567",
  alternatePhone: "",
  address: "Abule Egba, Lagos",
  bio: "Dedicated district agent focused on helping small businesses access financial opportunities.",
  agentId: "MG-AG-0018",
  role: "District Agent",
  district: "Abule Egba",
  state: "Lagos",
  dateJoined: "January 15, 2026",
  accountStatus: "Active",
  verificationStatus: "Verified",
  supervisor: "Operations Department",
};

function AgentProfile() {
  const [profile, setProfile] = useState(defaultProfile);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(defaultProfile);
  const [message, setMessage] = useState("");
  const [photo, setPhoto] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (stored) {
      try {
        const parsed = JSON.parse(stored);

        const updated = {
          ...defaultProfile,
          ...parsed,
        };

        setProfile(updated);
        setForm(updated);
      } catch {
        setProfile(defaultProfile);
        setForm(defaultProfile);
      }
    }
  }, []);

  const fullName = `${profile.firstName} ${profile.lastName}`;

  const initials = `${profile.firstName?.[0] || "M"}${
    profile.lastName?.[0] || "A"
  }`.toUpperCase();

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSave = (event) => {
    event.preventDefault();

    if (!form.firstName.trim() || !form.lastName.trim()) {
      setMessage("First name and last name are required.");
      return;
    }

    if (!form.email.trim() || !form.phone.trim()) {
      setMessage("Email and phone number are required.");
      return;
    }

    const updatedProfile = {
      ...profile,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      alternatePhone: form.alternatePhone.trim(),
      address: form.address.trim(),
      bio: form.bio.trim(),
    };

    setProfile(updatedProfile);
    setForm(updatedProfile);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updatedProfile)
    );

    setEditing(false);
    setMessage("Your profile has been updated successfully.");

    setTimeout(() => setMessage(""), 3500);
  };

  const handleCancel = () => {
    setForm(profile);
    setEditing(false);
    setMessage("");
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please select a valid image.");
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      setMessage("Your profile image must be smaller than 3MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setPhoto(reader.result);
    };

    reader.readAsDataURL(file);
  };

  return (
    <DashboardLayout
      activePage="My Profile"
      role="agent"
      user={{
        name: fullName,
        role: profile.role,
        district: profile.district,
      }}
    >
      <div className="mg-page-heading">
        <div>
          <span className="mg-eyebrow">Agent account</span>

          <h1>My Profile</h1>

          <p>
            Manage your personal information and view your
            district agent account details.
          </p>
        </div>

        {!editing && (
          <button
            type="button"
            className="mg-primary-button"
            onClick={() => {
              setForm(profile);
              setEditing(true);
              setMessage("");
            }}
          >
            Edit Profile
          </button>
        )}
      </div>

      {message && (
        <div className="mg-agent-profile-message">
          {message}
        </div>
      )}

      <div className="mg-agent-profile-layout">
        <aside className="mg-agent-profile-sidebar">
          <div className="mg-agent-profile-identity">
            <div className="mg-agent-profile-avatar">
              {photo ? (
                <img src={photo} alt={fullName} />
              ) : (
                <span>{initials}</span>
              )}
            </div>

            {editing && (
              <label className="mg-agent-photo-upload">
                Change profile photo

                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                />
              </label>
            )}

            <h2>{fullName}</h2>

            <p>{profile.role}</p>

            <span className="mg-agent-profile-status">
              <i />
              {profile.accountStatus}
            </span>
          </div>

          <div className="mg-agent-profile-sidebar-info">
            <div>
              <span>Agent ID</span>
              <strong>{profile.agentId}</strong>
            </div>

            <div>
              <span>Assigned District</span>
              <strong>{profile.district}</strong>
            </div>

            <div>
              <span>State</span>
              <strong>{profile.state}</strong>
            </div>

            <div>
              <span>Date Joined</span>
              <strong>{profile.dateJoined}</strong>
            </div>
          </div>

          <div className="mg-agent-profile-verification">
            <span>Account verification</span>

            <strong>
              {profile.verificationStatus}
            </strong>

            <p>
              Your agent account verification is managed by
              Moregains administration.
            </p>
          </div>
        </aside>

        <main className="mg-agent-profile-content">
          {editing ? (
            <form onSubmit={handleSave}>
              <section className="mg-agent-profile-card">
                <div className="mg-agent-profile-card-heading">
                  <div>
                    <h2>Personal Information</h2>

                    <p>
                      Update the personal details associated
                      with your agent account.
                    </p>
                  </div>
                </div>

                <div className="mg-agent-profile-form-grid">
                  <div className="mg-form-group">
                    <label>First Name</label>

                    <input
                      type="text"
                      name="firstName"
                      value={form.firstName}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="mg-form-group">
                    <label>Last Name</label>

                    <input
                      type="text"
                      name="lastName"
                      value={form.lastName}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="mg-form-group">
                    <label>Email Address</label>

                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="mg-form-group">
                    <label>Phone Number</label>

                    <input
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="mg-form-group">
                    <label>Alternative Phone</label>

                    <input
                      type="tel"
                      name="alternatePhone"
                      value={form.alternatePhone}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="mg-form-group">
                    <label>Residential Address</label>

                    <input
                      type="text"
                      name="address"
                      value={form.address}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="mg-form-group full">
                    <label>About Me</label>

                    <textarea
                      name="bio"
                      rows="4"
                      value={form.bio}
                      onChange={handleChange}
                      placeholder="Tell us a little about yourself..."
                    />
                  </div>
                </div>
              </section>

              <section className="mg-agent-profile-card">
                <div className="mg-agent-profile-card-heading">
                  <div>
                    <h2>Employment Information</h2>

                    <p>
                      These details are managed by the
                      administration team.
                    </p>
                  </div>
                </div>

                <div className="mg-agent-profile-locked-grid">
                  <div>
                    <span>Agent ID</span>
                    <strong>{profile.agentId}</strong>
                  </div>

                  <div>
                    <span>Assigned District</span>
                    <strong>{profile.district}</strong>
                  </div>

                  <div>
                    <span>Role</span>
                    <strong>{profile.role}</strong>
                  </div>

                  <div>
                    <span>Supervisor</span>
                    <strong>{profile.supervisor}</strong>
                  </div>
                </div>

                <div className="mg-agent-profile-locked-note">
                  🔒 Contact your administrator if any
                  employment information needs to be changed.
                </div>
              </section>

              <div className="mg-agent-profile-actions">
                <button
                  type="button"
                  className="mg-secondary-button"
                  onClick={handleCancel}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="mg-primary-button"
                >
                  Save Changes
                </button>
              </div>
            </form>
          ) : (
            <>
              <section className="mg-agent-profile-card">
                <div className="mg-agent-profile-card-heading">
                  <div>
                    <h2>Personal Information</h2>

                    <p>
                      Your registered personal and contact details.
                    </p>
                  </div>
                </div>

                <div className="mg-agent-profile-information-grid">
                  <div>
                    <span>First Name</span>
                    <strong>{profile.firstName}</strong>
                  </div>

                  <div>
                    <span>Last Name</span>
                    <strong>{profile.lastName}</strong>
                  </div>

                  <div>
                    <span>Email Address</span>
                    <strong>{profile.email}</strong>
                  </div>

                  <div>
                    <span>Phone Number</span>
                    <strong>{profile.phone}</strong>
                  </div>

                  <div>
                    <span>Alternative Phone</span>
                    <strong>
                      {profile.alternatePhone || "Not provided"}
                    </strong>
                  </div>

                  <div>
                    <span>Residential Address</span>
                    <strong>
                      {profile.address || "Not provided"}
                    </strong>
                  </div>

                  <div className="full">
                    <span>About Me</span>
                    <strong>
                      {profile.bio || "No biography added."}
                    </strong>
                  </div>
                </div>
              </section>

              <section className="mg-agent-profile-card">
                <div className="mg-agent-profile-card-heading">
                  <div>
                    <h2>Employment Information</h2>

                    <p>
                      Your official Moregains agent assignment.
                    </p>
                  </div>

                  <span className="mg-agent-profile-locked-label">
                    🔒 Admin managed
                  </span>
                </div>

                <div className="mg-agent-profile-information-grid">
                  <div>
                    <span>Agent ID</span>
                    <strong>{profile.agentId}</strong>
                  </div>

                  <div>
                    <span>Job Role</span>
                    <strong>{profile.role}</strong>
                  </div>

                  <div>
                    <span>Assigned District</span>
                    <strong>{profile.district}</strong>
                  </div>

                  <div>
                    <span>State</span>
                    <strong>{profile.state}</strong>
                  </div>

                  <div>
                    <span>Date Joined</span>
                    <strong>{profile.dateJoined}</strong>
                  </div>

                  <div>
                    <span>Supervisor</span>
                    <strong>{profile.supervisor}</strong>
                  </div>
                </div>
              </section>

              <section className="mg-agent-profile-card">
                <div className="mg-agent-profile-card-heading">
                  <div>
                    <h2>Account Status</h2>

                    <p>
                      Your current account standing.
                    </p>
                  </div>
                </div>

                <div className="mg-agent-account-status-grid">
                  <div>
                    <span>Account</span>

                    <strong className="mg-agent-status-active">
                      ● {profile.accountStatus}
                    </strong>
                  </div>

                  <div>
                    <span>Verification</span>

                    <strong className="mg-agent-status-active">
                      ● {profile.verificationStatus}
                    </strong>
                  </div>
                </div>
              </section>
            </>
          )}
        </main>
      </div>
    </DashboardLayout>
  );
}

export default AgentProfile;

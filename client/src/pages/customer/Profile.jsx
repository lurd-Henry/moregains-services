import { useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  ShieldCheck,
  Pencil,
  Save,
  X,
  Camera,
  Briefcase,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";

function Profile() {
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [profile, setProfile] = useState({
    id: "",
    full_name: "",
    email: "",
    phone: "",
    gender: "",
    date_of_birth: "",
    address: "",
    occupation: "",
    district_id: "",
    district_name: "",
    district_state: "",
    status: "",
    verification_status: "",
    profile_completion: 0,
  });

  const [originalProfile, setOriginalProfile] = useState(null);

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/customer/profile");
      const data = response.data.profile;

      const loadedProfile = {
        ...data,
        full_name: data.full_name || "",
        email: data.email || "",
        phone: data.phone || "",
        gender: data.gender || "",
        date_of_birth: data.date_of_birth
          ? String(data.date_of_birth).slice(0, 10)
          : "",
        address: data.address || "",
        occupation: data.occupation || "",
        district_id: data.district_id || "",
        district_name: data.district_name || "",
        district_state: data.district_state || "",
        status: data.status || "",
        verification_status: data.verification_status || "pending",
        profile_completion: Number(data.profile_completion) || 0,
      };

      setProfile(loadedProfile);
      setOriginalProfile(loadedProfile);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your profile. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const updateField = (field, value) => {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleCancel = () => {
    if (originalProfile) {
      setProfile(originalProfile);
    }

    setEditing(false);
    setError("");
    setSuccess("");
  };

  const handleSave = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        fullName: profile.full_name.trim(),
        phone: profile.phone.trim(),
        dateOfBirth: profile.date_of_birth || null,
        gender: profile.gender || null,
        address: profile.address.trim(),
        occupation: profile.occupation.trim(),
        districtId: profile.district_id || null,
      };

      const response = await api.patch(
        "/api/customer/profile",
        payload
      );

      setSuccess(
        response.data.message || "Profile updated successfully."
      );

      setEditing(false);

      await loadProfile();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save your changes. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const verificationStatus =
    profile.verification_status || "pending";

  const verificationLabel = (value) => {
    if (!value) return "Pending";

    return value.charAt(0).toUpperCase() + value.slice(1);
  };

  const Field = ({
    label,
    name,
    icon: Icon,
    type = "text",
    readOnly = false,
  }) => (
    <div className="mg-profile-field">
      <label htmlFor={name}>{label}</label>

      <div className="mg-profile-input">
        <Icon size={18} />

        <input
          id={name}
          name={name}
          type={type}
          value={profile[name] || ""}
          readOnly={!editing || readOnly}
          onChange={(e) => updateField(name, e.target.value)}
        />
      </div>
    </div>
  );

  if (loading) {
    return (
      <DashboardLayout
        role="customer"
        activePage="My Profile"
        user={{ name: "Customer", initials: "C" }}
      >
        <div className="auth-loading">
          <div className="auth-loading-spinner"></div>
          <p>Loading your profile...</p>
        </div>
      </DashboardLayout>
    );
  }

  const nameParts = profile.full_name.trim().split(/\s+/);
  const firstName = nameParts[0] || "Customer";
  const initials = nameParts
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();

  return (
    <DashboardLayout
      role="customer"
      activePage="My Profile"
      user={{
        name: profile.full_name || "Customer",
        initials: initials || "C",
      }}
    >
      <div className="mg-page-heading">
        <div>
          <span className="mg-page-eyebrow">MY ACCOUNT</span>
          <h1>Personal Profile</h1>
          <p>
            Manage your personal information and account details.
          </p>
        </div>

        {!editing ? (
          <button
            className="mg-primary-button"
            onClick={() => {
              setEditing(true);
              setSuccess("");
              setError("");
            }}
          >
            <Pencil size={17} />
            Edit Profile
          </button>
        ) : (
          <div className="mg-profile-actions">
            <button
              className="mg-secondary-button"
              onClick={handleCancel}
              disabled={saving}
            >
              <X size={17} /> Cancel
            </button>

            <button
              className="mg-primary-button"
              onClick={handleSave}
              disabled={saving}
            >
              <Save size={17} />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="mg-profile-message error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="mg-profile-message success" role="status">
          {success}
        </div>
      )}

      <form onSubmit={handleSave}>
        <div className="mg-profile-grid">
          <section className="mg-profile-card mg-profile-main">
            <div className="mg-profile-cover" />

            <div className="mg-profile-identity">
              <div className="mg-profile-photo">
                <UserRound size={34} />
                <button
                  type="button"
                  aria-label="Change profile picture"
                  disabled
                  title="Profile picture upload is not connected yet"
                >
                  <Camera size={15} />
                </button>
              </div>

              <div>
                <h2>{profile.full_name || "Customer"}</h2>
                <p>Moregains Customer</p>

                <span className="mg-status-badge success">
                  <ShieldCheck size={14} />
                  {verificationLabel(profile.status)}
                </span>
              </div>
            </div>

            <div className="mg-profile-divider" />

            <div className="mg-profile-section-title">
              <h3>Personal Information</h3>
              <span>Basic account details</span>
            </div>

            <div className="mg-profile-fields">
              <Field
                label="Full Name"
                name="full_name"
                icon={UserRound}
              />

              <Field
                label="Email Address"
                name="email"
                icon={Mail}
                type="email"
                readOnly
              />

              <Field
                label="Phone Number"
                name="phone"
                icon={Phone}
              />

              <div className="mg-profile-field">
                <label htmlFor="gender">Gender</label>

                <div className="mg-profile-input">
                  <UserRound size={18} />

                  <select
                    id="gender"
                    value={profile.gender}
                    disabled={!editing}
                    onChange={(e) =>
                      updateField("gender", e.target.value)
                    }
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <Field
                label="Date of Birth"
                name="date_of_birth"
                icon={CalendarDays}
                type="date"
              />

              <Field
                label="Occupation"
                name="occupation"
                icon={Briefcase}
              />
            </div>

            <div className="mg-profile-divider" />

            <div className="mg-profile-section-title">
              <h3>Residential Address</h3>
              <span>Your current location</span>
            </div>

            <div className="mg-profile-fields">
              <Field
                label="Residential Address"
                name="address"
                icon={MapPin}
              />

              <Field
                label="State"
                name="district_state"
                icon={MapPin}
                readOnly
              />

              <Field
                label="District"
                name="district_name"
                icon={MapPin}
                readOnly
              />
            </div>

            <p className="mg-profile-hint">
              To change your district, contact support. District
              selection will be enabled when the district directory
              is connected.
            </p>

            <div className="mg-profile-divider" />

            <div className="mg-profile-section-title">
              <h3>Profile Completion</h3>
              <span>
                {profile.profile_completion}% completed
              </span>
            </div>

            <div className="mg-profile-progress">
              <div
                style={{
                  width: `${Math.min(
                    100,
                    Math.max(0, profile.profile_completion)
                  )}%`,
                }}
              />
            </div>
          </section>

          <aside className="mg-profile-side">
            <div className="mg-profile-card mg-verification-card">
              <div className="mg-side-icon">
                <ShieldCheck size={23} />
              </div>

              <h3>Identity Verification</h3>

              <p>
                Complete your identity checks to improve your
                eligibility for financial services.
              </p>

              <div className="mg-verification-item">
                <span>Overall Verification</span>
                <strong
                  className={
                    verificationStatus === "verified"
                      ? "verified"
                      : "pending"
                  }
                >
                  {verificationLabel(verificationStatus)}
                </strong>
              </div>

              <div className="mg-verification-item">
                <span>NIN Verification</span>
                <strong className="pending">Not connected</strong>
              </div>

              <div className="mg-verification-item">
                <span>BVN Verification</span>
                <strong className="pending">Not connected</strong>
              </div>

              <div className="mg-verification-item">
                <span>Facial Verification</span>
                <strong className="pending">Not connected</strong>
              </div>

              <button
                type="button"
                className="mg-secondary-button full-width"
                disabled
                title="Verification integration is not available yet"
              >
                Verification Coming Soon
              </button>
            </div>

            <div className="mg-profile-card mg-account-card">
              <h3>Account Information</h3>

              <div>
                <span>Account type</span>
                <strong>Customer</strong>
              </div>

              <div>
                <span>Member since</span>
                <strong>
                  {profile.created_at
                    ? new Date(profile.created_at).toLocaleDateString(
                        "en-NG",
                        {
                          month: "long",
                          year: "numeric",
                        }
                      )
                    : "Not available"}
                </strong>
              </div>

              <div>
                <span>Account status</span>
                <strong
                  className={
                    profile.status === "active"
                      ? "verified"
                      : "pending"
                  }
                >
                  {verificationLabel(profile.status)}
                </strong>
              </div>

              <div>
                <span>Profile completion</span>
                <strong>{profile.profile_completion}%</strong>
              </div>
            </div>
          </aside>
        </div>
      </form>
    </DashboardLayout>
  );
}

export default Profile;

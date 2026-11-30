import { useState } from "react";
import { UserRound, Mail, Phone, MapPin, CalendarDays, ShieldCheck, Pencil, Save, X, Camera } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";

function Profile() {
  const [editing, setEditing] = useState(false);

  const [profile, setProfile] = useState({
    firstName: "Henry",
    lastName: "Lawson",
    email: "henry@example.com",
    phone: "+234 800 000 0000",
    gender: "Male",
    dateOfBirth: "2005-06-15",
    address: "Lagos, Nigeria",
    state: "Lagos",
    district: "Abule Egba",
  });

  const updateField = (field, value) => {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSave = () => {
    setEditing(false);
    alert("Profile updated successfully. Changes are currently saved for this demo session.");
  };

  const Field = ({ label, name, icon: Icon, type = "text" }) => (
    <div className="mg-profile-field">
      <label>{label}</label>

      <div className="mg-profile-input">
        <Icon size={18} />

        <input
          type={type}
          value={profile[name]}
          readOnly={!editing}
          onChange={(e) => updateField(name, e.target.value)}
        />
      </div>
    </div>
  );

  return (
    <DashboardLayout
      role="customer"
      activePage="My Profile"
      user={{ name: `${profile.firstName} ${profile.lastName}`, initials: "HL" }}
    >
      <div className="mg-page-heading">
        <div>
          <span className="mg-page-eyebrow">MY ACCOUNT</span>
          <h1>Personal Profile</h1>
          <p>Manage your personal information and account details.</p>
        </div>

        {!editing ? (
          <button className="mg-primary-button" onClick={() => setEditing(true)}>
            <Pencil size={17} />
            Edit Profile
          </button>
        ) : (
          <div className="mg-profile-actions">
            <button className="mg-secondary-button" onClick={() => setEditing(false)}>
              <X size={17} /> Cancel
            </button>

            <button className="mg-primary-button" onClick={handleSave}>
              <Save size={17} /> Save Changes
            </button>
          </div>
        )}
      </div>

      <div className="mg-profile-grid">

        <section className="mg-profile-card mg-profile-main">
          <div className="mg-profile-cover" />

          <div className="mg-profile-identity">
            <div className="mg-profile-photo">
              <UserRound size={34} />
              <button aria-label="Change profile picture">
                <Camera size={15} />
              </button>
            </div>

            <div>
              <h2>{profile.firstName} {profile.lastName}</h2>
              <p>Moregains Customer</p>
              <span className="mg-status-badge success">
                <ShieldCheck size={14} /> Active account
              </span>
            </div>
          </div>

          <div className="mg-profile-divider" />

          <div className="mg-profile-section-title">
            <h3>Personal Information</h3>
            <span>Basic account details</span>
          </div>

          <div className="mg-profile-fields">
            <Field label="First Name" name="firstName" icon={UserRound} />
            <Field label="Last Name" name="lastName" icon={UserRound} />
            <Field label="Email Address" name="email" icon={Mail} type="email" />
            <Field label="Phone Number" name="phone" icon={Phone} />
            <Field label="Gender" name="gender" icon={UserRound} />
            <Field label="Date of Birth" name="dateOfBirth" icon={CalendarDays} type="date" />
          </div>

          <div className="mg-profile-divider" />

          <div className="mg-profile-section-title">
            <h3>Residential Address</h3>
            <span>Your current location</span>
          </div>

          <div className="mg-profile-fields">
            <Field label="Residential Address" name="address" icon={MapPin} />
            <Field label="State" name="state" icon={MapPin} />
            <Field label="District" name="district" icon={MapPin} />
          </div>
        </section>

        <aside className="mg-profile-side">

          <div className="mg-profile-card mg-verification-card">
            <div className="mg-side-icon">
              <ShieldCheck size={23} />
            </div>

            <h3>Identity Verification</h3>
            <p>Complete your identity checks to improve your eligibility for financial services.</p>

            <div className="mg-verification-item">
              <span>NIN Verification</span>
              <strong className="pending">Pending</strong>
            </div>

            <div className="mg-verification-item">
              <span>BVN Verification</span>
              <strong className="pending">Pending</strong>
            </div>

            <div className="mg-verification-item">
              <span>Facial Verification</span>
              <strong className="pending">Pending</strong>
            </div>

            <button className="mg-secondary-button full-width">
              Complete Verification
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
              <strong>November 2026</strong>
            </div>

            <div>
              <span>Account status</span>
              <strong className="verified">Active</strong>
            </div>
          </div>

        </aside>
      </div>
    </DashboardLayout>
  );
}

export default Profile;

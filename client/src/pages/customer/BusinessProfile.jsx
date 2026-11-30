import { useState } from "react";
import {
  Store,
  MapPin,
  BriefcaseBusiness,
  CalendarDays,
  Wallet,
  Pencil,
  Save,
  X,
  Camera,
  ImagePlus,
  ShieldCheck,
  Clock,
  Building2,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";

function BusinessProfile() {
  const [editing, setEditing] = useState(false);

  const [business, setBusiness] = useState({
    name: "Henry's Fashion Store",
    category: "Fashion & Clothing",
    type: "Retail",
    description: "A retail fashion business offering quality clothing and accessories.",
    address: "12 Market Road, Abule Egba",
    district: "Abule Egba",
    state: "Lagos",
    years: "3",
    revenue: "450000",
    employees: "2",
    registration: "Not registered",
  });

  const [photos, setPhotos] = useState([]);

  const updateField = (field, value) => {
    setBusiness((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handlePhotos = (event) => {
    const files = Array.from(event.target.files || []);

    const newPhotos = files.map((file) => ({
      name: file.name,
      url: URL.createObjectURL(file),
    }));

    setPhotos((previous) => [...previous, ...newPhotos].slice(0, 5));
  };

  const removePhoto = (index) => {
    setPhotos((previous) => {
      const photo = previous[index];

      if (photo?.url) URL.revokeObjectURL(photo.url);

      return previous.filter((_, i) => i !== index);
    });
  };

  const handleSave = () => {
    setEditing(false);
    alert("Business profile saved for this demo session.");
  };

  const Field = ({ label, name, icon: Icon, type = "text" }) => (
    <div className="mg-profile-field">
      <label>{label}</label>

      <div className="mg-profile-input">
        <Icon size={18} />

        <input
          type={type}
          value={business[name]}
          readOnly={!editing}
          onChange={(event) => updateField(name, event.target.value)}
        />
      </div>
    </div>
  );

  const SelectField = ({ label, name, options, icon: Icon }) => (
    <div className="mg-profile-field">
      <label>{label}</label>

      <div className="mg-profile-input">
        <Icon size={18} />

        <select
          value={business[name]}
          disabled={!editing}
          onChange={(event) => updateField(name, event.target.value)}
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>
    </div>
  );

  return (
    <DashboardLayout
      role="customer"
      activePage="Business Profile"
      user={{ name: "Henry Lawson", initials: "HL" }}
    >
      <div className="mg-page-heading">
        <div>
          <span className="mg-page-eyebrow">MY BUSINESS</span>
          <h1>Business Profile</h1>
          <p>Manage your business information and verification details.</p>
        </div>

        {!editing ? (
          <button
            className="mg-primary-button"
            onClick={() => setEditing(true)}
          >
            <Pencil size={17} />
            Edit Business
          </button>
        ) : (
          <div className="mg-profile-actions">
            <button
              className="mg-secondary-button"
              onClick={() => setEditing(false)}
            >
              <X size={17} />
              Cancel
            </button>

            <button
              className="mg-primary-button"
              onClick={handleSave}
            >
              <Save size={17} />
              Save Changes
            </button>
          </div>
        )}
      </div>

      <div className="mg-business-layout">

        <section className="mg-profile-card">

          <div className="mg-business-banner">
            <div className="mg-business-icon">
              <Store size={30} />
            </div>

            <div>
              <span>REGISTERED BUSINESS PROFILE</span>
              <h2>{business.name}</h2>
              <p>{business.category}</p>
            </div>

            <span className="mg-business-status">
              <Clock size={14} />
              Pending verification
            </span>
          </div>

          <div className="mg-business-form">

            <div className="mg-profile-section-title">
              <h3>Business Information</h3>
              <span>Tell us about your business.</span>
            </div>

            <div className="mg-profile-fields">

              <Field
                label="Business Name"
                name="name"
                icon={Store}
              />

              <SelectField
                label="Business Category"
                name="category"
                icon={BriefcaseBusiness}
                options={[
                  "Fashion & Clothing",
                  "Food & Restaurant",
                  "Beauty & Cosmetics",
                  "Electronics",
                  "Agriculture",
                  "Transportation",
                  "Retail & Trading",
                  "Services",
                  "Other",
                ]}
              />

              <SelectField
                label="Business Type"
                name="type"
                icon={Building2}
                options={[
                  "Retail",
                  "Wholesale",
                  "Manufacturing",
                  "Service Provider",
                  "Online Business",
                  "Other",
                ]}
              />

              <Field
                label="Years in Operation"
                name="years"
                icon={CalendarDays}
                type="number"
              />

              <Field
                label="Number of Employees"
                name="employees"
                icon={BriefcaseBusiness}
                type="number"
              />

              <SelectField
                label="Business Registration"
                name="registration"
                icon={ShieldCheck}
                options={[
                  "Not registered",
                  "CAC registered",
                  "Registration in progress",
                ]}
              />

              <Field
                label="Estimated Monthly Revenue (₦)"
                name="revenue"
                icon={Wallet}
                type="number"
              />

            </div>

            <div className="mg-business-description">
              <label>Business Description</label>

              <textarea
                rows="4"
                value={business.description}
                readOnly={!editing}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                placeholder="Describe your business..."
              />
            </div>

            <div className="mg-profile-divider" />

            <div className="mg-profile-section-title">
              <h3>Business Location</h3>
              <span>Where does your business operate?</span>
            </div>

            <div className="mg-profile-fields">

              <Field
                label="Business Address"
                name="address"
                icon={MapPin}
              />

              <Field
                label="District"
                name="district"
                icon={MapPin}
              />

              <Field
                label="State"
                name="state"
                icon={MapPin}
              />

            </div>

            <div className="mg-profile-divider" />

            <div className="mg-profile-section-title">
              <h3>Business Photographs</h3>
              <span>
                Upload photographs of your shop, workspace or products.
              </span>
            </div>

            <div className="mg-business-photos">

              {photos.map((photo, index) => (
                <div className="mg-business-photo" key={`${photo.name}-${index}`}>
                  <img src={photo.url} alt={photo.name} />

                  {editing && (
                    <button
                      type="button"
                      onClick={() => removePhoto(index)}
                      aria-label="Remove photograph"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
              ))}

              {editing && photos.length < 5 && (
                <label className="mg-business-upload">
                  <ImagePlus size={25} />
                  <span>Add Photograph</span>

                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    hidden
                    onChange={handlePhotos}
                  />
                </label>
              )}

              {!editing && photos.length === 0 && (
                <div className="mg-business-empty">
                  <Camera size={25} />
                  <span>No business photographs uploaded.</span>
                </div>
              )}

            </div>

            <p className="mg-business-photo-note">
              Maximum 5 photographs. Image uploads are currently for demonstration;
              they will be connected to cloud storage later.
            </p>

          </div>
        </section>

        <aside className="mg-profile-side">

          <div className="mg-profile-card mg-business-verification">

            <div className="mg-side-icon">
              <ShieldCheck size={23} />
            </div>

            <h3>Business Verification</h3>

            <p>
              Your business information will be reviewed by your assigned
              field agent before an administrator makes a loan decision.
            </p>

            <div className="mg-business-progress">
              <div>
                <span>Profile completion</span>
                <strong>75%</strong>
              </div>

              <div className="mg-business-progress-track">
                <span />
              </div>
            </div>

            <div className="mg-verification-item">
              <span>Business information</span>
              <strong className="verified">Submitted</strong>
            </div>

            <div className="mg-verification-item">
              <span>Location details</span>
              <strong className="verified">Submitted</strong>
            </div>

            <div className="mg-verification-item">
              <span>Business photographs</span>
              <strong className="pending">Pending</strong>
            </div>

            <div className="mg-verification-item">
              <span>Agent assessment</span>
              <strong className="pending">Pending</strong>
            </div>

          </div>

          <div className="mg-profile-card">
            <div className="mg-side-icon">
              <Building2 size={23} />
            </div>

            <h3>Why we need this</h3>

            <p className="mg-business-info-text">
              Your business information helps Moregains understand your
              operations, assess your application and connect you with
              the appropriate district field agent.
            </p>
          </div>

        </aside>

      </div>
    </DashboardLayout>
  );
}

export default BusinessProfile;

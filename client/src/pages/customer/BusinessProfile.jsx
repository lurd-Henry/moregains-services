import { useEffect, useState } from "react";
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
  Users,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";

function BusinessProfile() {
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [business, setBusiness] = useState({
    id: "",
    business_name: "",
    business_type: "",
    business_address: "",
    years_in_business: "",
    monthly_income: "",
    monthly_expenses: "",
    employee_count: "",
    description: "",
    created_at: "",
    updated_at: "",
  });

  const [originalBusiness, setOriginalBusiness] = useState(null);

  const [customerLocation, setCustomerLocation] = useState({
    name: "",
    district: "",
    state: "",
  });

  const [photos, setPhotos] = useState([]);

  const loadBusinessProfile = async () => {
    const response = await api.get(
      "/api/customer/profile/business"
    );

    const data = response.data.businessProfile;

    const loadedBusiness = {
      id: data?.id || "",
      business_name: data?.business_name || "",
      business_type: data?.business_type || "",
      business_address: data?.business_address || "",
      years_in_business: data?.years_in_business ?? "",
      monthly_income: data?.monthly_income ?? "",
      monthly_expenses: data?.monthly_expenses ?? "",
      employee_count: data?.employee_count ?? "",
      description: data?.description || "",
      created_at: data?.created_at || "",
      updated_at: data?.updated_at || "",
    };

    setBusiness(loadedBusiness);
    setOriginalBusiness(loadedBusiness);
  };

  const loadCustomerLocation = async () => {
    try {
      const response = await api.get("/api/customer/profile");
      const profile = response.data.profile || {};

      setCustomerLocation({
        name: profile.full_name || "Customer",
        district: profile.district_name || "",
        state: profile.district_state || "",
      });
    } catch {
      // Business profile can still load if personal location fails.
    }
  };

  useEffect(() => {
    const initializePage = async () => {
      try {
        setLoading(true);
        setError("");

        await Promise.all([
          loadBusinessProfile(),
          loadCustomerLocation(),
        ]);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load your business profile. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    initializePage();
  }, []);

  useEffect(() => {
    return () => {
      photos.forEach((photo) => {
        if (photo.url) {
          URL.revokeObjectURL(photo.url);
        }
      });
    };
  }, [photos]);

  const updateField = (field, value) => {
    setBusiness((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleCancel = () => {
    if (originalBusiness) {
      setBusiness(originalBusiness);
    }

    setEditing(false);
    setError("");
    setSuccess("");
  };

  const handleSave = async (event) => {
    event.preventDefault();

    if (!business.business_name.trim()) {
      setError("Please enter your business name.");
      return;
    }

    if (!business.business_type.trim()) {
      setError("Please select your business type.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        businessName: business.business_name.trim(),
        businessType: business.business_type.trim(),
        businessAddress: business.business_address.trim(),
        yearsInBusiness:
          business.years_in_business === ""
            ? null
            : Number(business.years_in_business),
        monthlyIncome:
          business.monthly_income === ""
            ? null
            : Number(business.monthly_income),
        monthlyExpenses:
          business.monthly_expenses === ""
            ? null
            : Number(business.monthly_expenses),
        employeeCount:
          business.employee_count === ""
            ? null
            : Number(business.employee_count),
        description: business.description.trim(),
      };

      const numericFields = [
        ["Years in operation", payload.yearsInBusiness],
        ["Monthly income", payload.monthlyIncome],
        ["Monthly expenses", payload.monthlyExpenses],
        ["Number of employees", payload.employeeCount],
      ];

      for (const [label, value] of numericFields) {
        if (
          value !== null &&
          (!Number.isFinite(value) || value < 0)
        ) {
          setError(`${label} must be a valid non-negative number.`);
          return;
        }
      }

      const response = await api.patch(
        "/api/customer/profile/business",
        payload
      );

      const saved = response.data.businessProfile;

      const updatedBusiness = {
        id: saved.id || "",
        business_name: saved.business_name || "",
        business_type: saved.business_type || "",
        business_address: saved.business_address || "",
        years_in_business: saved.years_in_business ?? "",
        monthly_income: saved.monthly_income ?? "",
        monthly_expenses: saved.monthly_expenses ?? "",
        employee_count: saved.employee_count ?? "",
        description: saved.description || "",
        created_at: saved.created_at || "",
        updated_at: saved.updated_at || "",
      };

      setBusiness(updatedBusiness);
      setOriginalBusiness(updatedBusiness);
      setEditing(false);

      setSuccess(
        response.data.message ||
          "Business profile updated successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save your business profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePhotos = (event) => {
    const files = Array.from(event.target.files || []);

    const remainingSlots = 5 - photos.length;
    const selectedFiles = files.slice(0, remainingSlots);

    const newPhotos = selectedFiles
      .filter((file) => file.type.startsWith("image/"))
      .map((file) => ({
        name: file.name,
        url: URL.createObjectURL(file),
      }));

    setPhotos((previous) => [
      ...previous,
      ...newPhotos,
    ].slice(0, 5));

    event.target.value = "";
  };

  const removePhoto = (index) => {
    setPhotos((previous) => {
      const photo = previous[index];

      if (photo?.url) {
        URL.revokeObjectURL(photo.url);
      }

      return previous.filter((_, i) => i !== index);
    });
  };

  const formatMoney = (value) => {
    if (value === "" || value === null || value === undefined) {
      return "Not provided";
    }

    return `₦${Number(value).toLocaleString("en-NG")}`;
  };

  const getCompletion = () => {
    const fields = [
      business.business_name,
      business.business_type,
      business.business_address,
      business.years_in_business,
      business.monthly_income,
      business.monthly_expenses,
      business.employee_count,
      business.description,
    ];

    const completed = fields.filter(
      (value) =>
        value !== null &&
        value !== undefined &&
        String(value).trim() !== ""
    ).length;

    return Math.round((completed / fields.length) * 100);
  };

  const Field = ({
    label,
    name,
    icon: Icon,
    type = "text",
    placeholder = "",
  }) => (
    <div className="mg-profile-field">
      <label htmlFor={name}>{label}</label>

      <div className="mg-profile-input">
        <Icon size={18} />

        <input
          id={name}
          type={type}
          value={business[name]}
          readOnly={!editing}
          min={type === "number" ? "0" : undefined}
          placeholder={placeholder}
          onChange={(event) =>
            updateField(name, event.target.value)
          }
        />
      </div>
    </div>
  );

  const SelectField = ({
    label,
    name,
    options,
    icon: Icon,
  }) => (
    <div className="mg-profile-field">
      <label htmlFor={name}>{label}</label>

      <div className="mg-profile-input">
        <Icon size={18} />

        <select
          id={name}
          value={business[name]}
          disabled={!editing}
          onChange={(event) =>
            updateField(name, event.target.value)
          }
        >
          <option value="">Select business type</option>

          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>
    </div>
  );

  if (loading) {
    return (
      <DashboardLayout
        role="customer"
        activePage="Business Profile"
        user={{ name: "Customer", initials: "C" }}
      >
        <div className="auth-loading">
          <div className="auth-loading-spinner"></div>
          <p>Loading your business profile...</p>
        </div>
      </DashboardLayout>
    );
  }

  const initials = customerLocation.name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();

  const completion = getCompletion();

  return (
    <DashboardLayout
      role="customer"
      activePage="Business Profile"
      user={{
        name: customerLocation.name,
        initials: initials || "C",
      }}
    >
      <div className="mg-page-heading">
        <div>
          <span className="mg-page-eyebrow">MY BUSINESS</span>
          <h1>Business Profile</h1>
          <p>
            Manage your business information and verification details.
          </p>
        </div>

        {!editing ? (
          <button
            type="button"
            className="mg-primary-button"
            onClick={() => {
              setEditing(true);
              setError("");
              setSuccess("");
            }}
          >
            <Pencil size={17} />
            Edit Business
          </button>
        ) : (
          <div className="mg-profile-actions">
            <button
              type="button"
              className="mg-secondary-button"
              onClick={handleCancel}
              disabled={saving}
            >
              <X size={17} />
              Cancel
            </button>

            <button
              type="submit"
              form="business-profile-form"
              className="mg-primary-button"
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

      <form
        id="business-profile-form"
        onSubmit={handleSave}
      >
        <div className="mg-business-layout">
          <section className="mg-profile-card">
            <div className="mg-business-banner">
              <div className="mg-business-icon">
                <Store size={30} />
              </div>

              <div>
                <span>BUSINESS PROFILE</span>
                <h2>
                  {business.business_name || "Your Business"}
                </h2>
                <p>
                  {business.business_type || "Business type not selected"}
                </p>
              </div>

              <span className="mg-business-status">
                <Clock size={14} />
                Verification status unavailable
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
                  name="business_name"
                  icon={Store}
                  placeholder="Enter business name"
                />

                <SelectField
                  label="Business Type"
                  name="business_type"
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
                  name="years_in_business"
                  icon={CalendarDays}
                  type="number"
                  placeholder="e.g. 3"
                />

                <Field
                  label="Number of Employees"
                  name="employee_count"
                  icon={Users}
                  type="number"
                  placeholder="e.g. 2"
                />

                <Field
                  label="Estimated Monthly Income (₦)"
                  name="monthly_income"
                  icon={Wallet}
                  type="number"
                  placeholder="e.g. 450000"
                />

                <Field
                  label="Estimated Monthly Expenses (₦)"
                  name="monthly_expenses"
                  icon={Wallet}
                  type="number"
                  placeholder="e.g. 150000"
                />
              </div>

              <div className="mg-business-description">
                <label htmlFor="business-description">
                  Business Description
                </label>

                <textarea
                  id="business-description"
                  rows="4"
                  value={business.description}
                  readOnly={!editing}
                  placeholder="Describe your business..."
                  onChange={(event) =>
                    updateField("description", event.target.value)
                  }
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
                  name="business_address"
                  icon={MapPin}
                  placeholder="Enter your business address"
                />

                <div className="mg-profile-field">
                  <label>Customer District</label>
                  <div className="mg-profile-input">
                    <MapPin size={18} />
                    <input
                      value={customerLocation.district}
                      readOnly
                      placeholder="Not available"
                    />
                  </div>
                </div>

                <div className="mg-profile-field">
                  <label>State</label>
                  <div className="mg-profile-input">
                    <MapPin size={18} />
                    <input
                      value={customerLocation.state}
                      readOnly
                      placeholder="Not available"
                    />
                  </div>
                </div>
              </div>

              <p className="mg-profile-hint">
                Your district and state are taken from your personal
                profile. The business address is stored separately.
              </p>

              <div className="mg-profile-divider" />

              <div className="mg-profile-section-title">
                <h3>Business Photographs</h3>
                <span>
                  Upload photographs of your shop, workspace or products.
                </span>
              </div>

              <div className="mg-business-photos">
                {photos.map((photo, index) => (
                  <div
                    className="mg-business-photo"
                    key={`${photo.name}-${index}`}
                  >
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
                    <span>
                      No photographs uploaded in this session.
                    </span>
                  </div>
                )}
              </div>

              <p className="mg-business-photo-note">
                You can preview up to 5 photographs here. They are
                temporary previews and are not uploaded or saved yet.
                Cloud storage integration will come later.
              </p>
            </div>
          </section>

          <aside className="mg-profile-side">
            <div className="mg-profile-card mg-business-verification">
              <div className="mg-side-icon">
                <ShieldCheck size={23} />
              </div>

              <h3>Business Profile Progress</h3>

              <p>
                Complete your business information to prepare your
                profile for the verification process.
              </p>

              <div className="mg-business-progress">
                <div>
                  <span>Profile completion</span>
                  <strong>{completion}%</strong>
                </div>

                <div className="mg-business-progress-track">
                  <span
                    style={{ width: `${completion}%` }}
                  />
                </div>
              </div>

              <div className="mg-verification-item">
                <span>Business information</span>
                <strong
                  className={
                    business.business_name &&
                    business.business_type
                      ? "verified"
                      : "pending"
                  }
                >
                  {business.business_name &&
                  business.business_type
                    ? "Completed"
                    : "Incomplete"}
                </strong>
              </div>

              <div className="mg-verification-item">
                <span>Location details</span>
                <strong
                  className={
                    business.business_address
                      ? "verified"
                      : "pending"
                  }
                >
                  {business.business_address
                    ? "Completed"
                    : "Incomplete"}
                </strong>
              </div>

              <div className="mg-verification-item">
                <span>Business photographs</span>
                <strong className="pending">
                  Not connected
                </strong>
              </div>

              <div className="mg-verification-item">
                <span>Agent assessment</span>
                <strong className="pending">
                  Not available
                </strong>
              </div>
            </div>

            <div className="mg-profile-card">
              <div className="mg-side-icon">
                <Building2 size={23} />
              </div>

              <h3>Financial Overview</h3>

              <div className="mg-verification-item">
                <span>Monthly income</span>
                <strong>
                  {formatMoney(business.monthly_income)}
                </strong>
              </div>

              <div className="mg-verification-item">
                <span>Monthly expenses</span>
                <strong>
                  {formatMoney(business.monthly_expenses)}
                </strong>
              </div>

              <p className="mg-business-info-text">
                These figures are provided by you and help
                Moregains understand your business operations.
              </p>
            </div>

            <div className="mg-profile-card">
              <div className="mg-side-icon">
                <BriefcaseBusiness size={23} />
              </div>

              <h3>Why we need this</h3>

              <p className="mg-business-info-text">
                Your business information helps Moregains understand
                your operations, assess your application and connect
                you with the appropriate district field agent.
              </p>
            </div>
          </aside>
        </div>
      </form>
    </DashboardLayout>
  );
}

export default BusinessProfile;

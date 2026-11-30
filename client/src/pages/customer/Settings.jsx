import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout.jsx";

const STORAGE_KEY = "moregains_customer_settings";

const defaultSettings = {
  emailNotifications: true,
  smsNotifications: true,
  applicationUpdates: true,
  repaymentReminders: true,
  promotionalUpdates: false,
  loginAlerts: true,
  twoFactorAuthentication: false,
  language: "English",
};

function Settings() {
  const navigate = useNavigate();

  const [settings, setSettings] = useState(defaultSettings);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      try {
        setSettings({
          ...defaultSettings,
          ...JSON.parse(saved),
        });
      } catch {
        setSettings(defaultSettings);
      }
    }
  }, []);

  const updateSetting = (key, value) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const saveSettings = () => {
    setSaving(true);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));

    setTimeout(() => {
      setSaving(false);
      alert("Your preferences have been saved.");
    }, 400);
  };

  const handlePasswordChange = (event) => {
    event.preventDefault();

    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      alert("Please complete all password fields.");
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      alert("Your new password must contain at least 8 characters.");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert("Your new passwords do not match.");
      return;
    }

    alert(
      "Password changes are currently in demo mode. This feature will be connected to secure backend authentication."
    );

    setPasswordForm({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
  };

  const handleSignOut = () => {
    const confirmed = window.confirm(
      "Are you sure you want to sign out?"
    );

    if (confirmed) {
      alert(
        "Demo mode: authentication is not connected yet. Your account session has not been terminated."
      );
    }
  };

  const Toggle = ({ label, description, value, onChange }) => (
    <div className="mg-settings-toggle-row">
      <div className="mg-settings-toggle-copy">
        <strong>{label}</strong>
        <p>{description}</p>
      </div>

      <button
        type="button"
        className={`mg-settings-switch ${value ? "active" : ""}`}
        onClick={() => onChange(!value)}
        aria-label={`Toggle ${label}`}
        aria-pressed={value}
      >
        <span />
      </button>
    </div>
  );

  return (
    <DashboardLayout activePage="Settings" role="customer">
      <div className="mg-settings-page">

        <div className="mg-page-heading">
          <div>
            <span className="mg-settings-eyebrow">
              ACCOUNT MANAGEMENT
            </span>

            <h1>Account Settings</h1>

            <p>
              Manage your preferences, security and account experience.
            </p>
          </div>
        </div>

        {/* Account information */}

        <section className="mg-settings-card">
          <div className="mg-settings-card-heading">
            <div className="mg-settings-icon">👤</div>

            <div>
              <h2>Account Information</h2>
              <p>Your basic account details.</p>
            </div>
          </div>

          <div className="mg-settings-account">
            <div className="mg-settings-avatar">HL</div>

            <div className="mg-settings-account-info">
              <h3>Henry Lawson</h3>
              <p>henrylawson@example.com</p>
              <span className="mg-settings-status">
                ● Active Account
              </span>
            </div>

            <button
              className="mg-settings-outline-button"
              onClick={() => navigate("/dashboard/profile")}
            >
              Edit Profile
            </button>
          </div>

          <div className="mg-settings-info-grid">
            <div>
              <span>Account ID</span>
              <strong>MG-CUS-000124</strong>
            </div>

            <div>
              <span>Account Type</span>
              <strong>Customer</strong>
            </div>

            <div>
              <span>Member Since</span>
              <strong>September 2026</strong>
            </div>
          </div>
        </section>

        {/* Notification preferences */}

        <section className="mg-settings-card">
          <div className="mg-settings-card-heading">
            <div className="mg-settings-icon">🔔</div>

            <div>
              <h2>Notification Preferences</h2>
              <p>Choose how Moregains keeps you informed.</p>
            </div>
          </div>

          <div className="mg-settings-group">
            <h3>Communication Channels</h3>

            <Toggle
              label="Email Notifications"
              description="Receive important updates through your email."
              value={settings.emailNotifications}
              onChange={(value) =>
                updateSetting("emailNotifications", value)
              }
            />

            <Toggle
              label="SMS Notifications"
              description="Receive account updates through text messages."
              value={settings.smsNotifications}
              onChange={(value) =>
                updateSetting("smsNotifications", value)
              }
            />
          </div>

          <div className="mg-settings-divider" />

          <div className="mg-settings-group">
            <h3>Notification Categories</h3>

            <Toggle
              label="Application Updates"
              description="Get notified when your loan application changes status."
              value={settings.applicationUpdates}
              onChange={(value) =>
                updateSetting("applicationUpdates", value)
              }
            />

            <Toggle
              label="Repayment Reminders"
              description="Receive reminders about upcoming repayments."
              value={settings.repaymentReminders}
              onChange={(value) =>
                updateSetting("repaymentReminders", value)
              }
            />

            <Toggle
              label="Promotional Updates"
              description="Hear about new services, offers and announcements."
              value={settings.promotionalUpdates}
              onChange={(value) =>
                updateSetting("promotionalUpdates", value)
              }
            />
          </div>
        </section>

        {/* Security */}

        <section className="mg-settings-card">
          <div className="mg-settings-card-heading">
            <div className="mg-settings-icon">🔐</div>

            <div>
              <h2>Security & Privacy</h2>
              <p>Manage the security preferences of your account.</p>
            </div>
          </div>

          <div className="mg-settings-group">
            <Toggle
              label="Login Alerts"
              description="Receive alerts when your account is accessed."
              value={settings.loginAlerts}
              onChange={(value) =>
                updateSetting("loginAlerts", value)
              }
            />

            <Toggle
              label="Two-Factor Authentication"
              description="Add another layer of protection to your account."
              value={settings.twoFactorAuthentication}
              onChange={(value) =>
                updateSetting("twoFactorAuthentication", value)
              }
            />

            {settings.twoFactorAuthentication && (
              <div className="mg-settings-demo-notice">
                Two-factor authentication is a preview setting.
                Secure verification will be enabled when backend
                authentication is implemented.
              </div>
            )}
          </div>

          <div className="mg-settings-divider" />

          <div className="mg-settings-password-heading">
            <div>
              <h3>Change Password</h3>
              <p>Update your account password.</p>
            </div>
          </div>

          <form
            className="mg-settings-password-form"
            onSubmit={handlePasswordChange}
          >
            {[
              {
                key: "currentPassword",
                label: "Current Password",
              },
              {
                key: "newPassword",
                label: "New Password",
              },
              {
                key: "confirmPassword",
                label: "Confirm New Password",
              },
            ].map((field) => (
              <div className="mg-settings-field" key={field.key}>
                <label>{field.label}</label>

                <input
                  type={showPassword ? "text" : "password"}
                  value={passwordForm[field.key]}
                  onChange={(event) =>
                    setPasswordForm((previous) => ({
                      ...previous,
                      [field.key]: event.target.value,
                    }))
                  }
                  placeholder={`Enter ${field.label.toLowerCase()}`}
                />
              </div>
            ))}

            <label className="mg-settings-show-password">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(event) =>
                  setShowPassword(event.target.checked)
                }
              />
              Show passwords
            </label>

            <button type="submit" className="mg-settings-primary-button">
              Update Password
            </button>
          </form>

          <p className="mg-settings-security-note">
            🔒 Password changes are currently in demo mode. Your
            password is not stored or changed by this form.
          </p>
        </section>

        {/* General preferences */}

        <section className="mg-settings-card">
          <div className="mg-settings-card-heading">
            <div className="mg-settings-icon">⚙️</div>

            <div>
              <h2>General Preferences</h2>
              <p>Customize your Moregains experience.</p>
            </div>
          </div>

          <div className="mg-settings-field">
            <label>Preferred Language</label>

            <select
              value={settings.language}
              onChange={(event) =>
                updateSetting("language", event.target.value)
              }
            >
              <option value="English">English</option>
              <option value="Yoruba">Yoruba</option>
              <option value="Igbo">Igbo</option>
              <option value="Hausa">Hausa</option>
            </select>
          </div>

          <div className="mg-settings-save-row">
            <span>Your preferences are stored on this device.</span>

            <button
              className="mg-settings-primary-button"
              onClick={saveSettings}
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Preferences"}
            </button>
          </div>
        </section>

        {/* Account activity */}

        <section className="mg-settings-card">
          <div className="mg-settings-card-heading">
            <div className="mg-settings-icon">📱</div>

            <div>
              <h2>Account Activity</h2>
              <p>Review your account access information.</p>
            </div>
          </div>

          <div className="mg-settings-activity">
            <div className="mg-settings-activity-icon">💻</div>

            <div>
              <strong>Current Device</strong>
              <p>Web browser · Current session</p>
              <span>Session information will be available after authentication is connected.</span>
            </div>

            <span className="mg-settings-current-badge">Current</span>
          </div>

          <div className="mg-settings-divider" />

          <button
            className="mg-settings-danger-button"
            onClick={handleSignOut}
          >
            Sign Out
          </button>

          <p className="mg-settings-security-note">
            Account session management will be connected to the backend.
          </p>
        </section>

        <div className="mg-settings-footer">
          <p>Moregains Services · Your growth, our commitment.</p>
          <span>Version 1.0.0 · Customer Portal</span>
        </div>

      </div>
    </DashboardLayout>
  );
}

export default Settings;

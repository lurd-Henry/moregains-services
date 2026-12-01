import { useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout.jsx";

const STORAGE_KEY = "moregains_admin_settings";

const defaultSettings = {
  emailNotifications: true,
  securityAlerts: true,
  applicationAlerts: true,
  repaymentAlerts: true,
  disbursementAlerts: true,
  agentActivityAlerts: false,
  desktopNotifications: false,
  twoFactorEnabled: false,
  sessionTimeout: "30",
  theme: "light",
  compactDashboard: false,
};

function getSettings() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
  } catch {
    return defaultSettings;
  }
}

function AdminSettings() {
  const [settings, setSettings] = useState(getSettings);
  const [message, setMessage] = useState("");

  const updateSetting = (name, value) => {
    setSettings((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
  };

  const saveSettings = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    setMessage("Your preferences have been saved.");
  };

  const resetSettings = () => {
    setSettings(defaultSettings);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultSettings));
    setMessage("Settings have been restored to their defaults.");
  };

  const Toggle = ({ label, description, name }) => (
    <div className="mg-admin-setting-row">
      <div>
        <strong>{label}</strong>
        <p>{description}</p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={settings[name]}
        className={`mg-admin-toggle ${settings[name] ? "active" : ""}`}
        onClick={() => updateSetting(name, !settings[name])}
      >
        <span />
      </button>
    </div>
  );

  return (
    <DashboardLayout role="admin">
      <div className="mg-admin-account-page">

        <div className="mg-admin-account-header">
          <div>
            <span className="mg-admin-account-eyebrow">
              ACCOUNT MANAGEMENT
            </span>
            <h1>Settings</h1>
            <p>Configure your account preferences and security options.</p>
          </div>
        </div>

        <div className="mg-admin-account-card">
          <div className="mg-admin-account-card-heading">
            <div>
              <h2>Notification Preferences</h2>
              <p>Choose which platform activities you want to receive alerts about.</p>
            </div>
          </div>

          <Toggle
            name="emailNotifications"
            label="Email Notifications"
            description="Receive administrative updates through email."
          />

          <Toggle
            name="securityAlerts"
            label="Security Alerts"
            description="Receive alerts about suspicious activity and security events."
          />

          <Toggle
            name="applicationAlerts"
            label="Loan Application Alerts"
            description="Get notified when customers submit loan applications."
          />

          <Toggle
            name="repaymentAlerts"
            label="Repayment Alerts"
            description="Receive updates when repayment receipts are submitted or confirmed."
          />

          <Toggle
            name="disbursementAlerts"
            label="Disbursement Alerts"
            description="Receive updates about pending and completed disbursements."
          />

          <Toggle
            name="agentActivityAlerts"
            label="Agent Activity Alerts"
            description="Receive notifications about agent activities and reports."
          />

          <Toggle
            name="desktopNotifications"
            label="Browser Notifications"
            description="Enable browser notifications when supported and permission is granted."
          />
        </div>

        <div className="mg-admin-account-card">
          <div className="mg-admin-account-card-heading">
            <div>
              <h2>Security Preferences</h2>
              <p>Manage your account security preferences.</p>
            </div>
          </div>

          <Toggle
            name="twoFactorEnabled"
            label="Two-Factor Authentication"
            description="Preference for an additional verification step when signing in."
          />

          <div className="mg-admin-setting-select-row">
            <div>
              <strong>Session Timeout</strong>
              <p>Choose how long an inactive session should remain open.</p>
            </div>

            <select
              value={settings.sessionTimeout}
              onChange={(event) =>
                updateSetting("sessionTimeout", event.target.value)
              }
            >
              <option value="15">15 minutes</option>
              <option value="30">30 minutes</option>
              <option value="60">1 hour</option>
              <option value="120">2 hours</option>
            </select>
          </div>

          <div className="mg-admin-account-info">
            <span>🛡️</span>
            <p>
              These are currently saved preferences only. Actual two-factor
              authentication and session expiration must be enforced by the
              backend authentication system.
            </p>
          </div>
        </div>

        <div className="mg-admin-account-card">
          <div className="mg-admin-account-card-heading">
            <div>
              <h2>Dashboard Preferences</h2>
              <p>Adjust how your administrative workspace appears.</p>
            </div>
          </div>

          <div className="mg-admin-setting-select-row">
            <div>
              <strong>Appearance</strong>
              <p>Select your preferred dashboard appearance.</p>
            </div>

            <select
              value={settings.theme}
              onChange={(event) =>
                updateSetting("theme", event.target.value)
              }
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="system">System Default</option>
            </select>
          </div>

          <Toggle
            name="compactDashboard"
            label="Compact Dashboard"
            description="Preference for a more condensed dashboard layout."
          />
        </div>

        {message && (
          <div className="mg-admin-account-success">
            ✓ {message}
          </div>
        )}

        <div className="mg-admin-account-actions">
          <button
            type="button"
            className="mg-admin-settings-reset"
            onClick={resetSettings}
          >
            Restore Defaults
          </button>

          <button type="button" onClick={saveSettings}>
            Save Preferences
          </button>
        </div>

      </div>
    </DashboardLayout>
  );
}

export default AdminSettings;

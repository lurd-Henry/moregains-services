import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout.jsx";

const STORAGE_KEY = "moregains_agent_settings";

const defaultSettings = {
  notifications: {
    customerAssignments: true,
    verificationReminders: true,
    fieldVisitUpdates: true,
    assessmentUpdates: true,
    recommendationUpdates: true,
    operationsAnnouncements: true,
    emailNotifications: true,
    smsNotifications: false,
  },

  security: {
    loginAlerts: true,
    twoFactorEnabled: false,
  },

  work: {
    preferredLanguage: "English",
    preferredContactMethod: "Phone call",
    availability: "Available",
    dailyVisitTarget: "5",
    emailSummary: true,
  },
};

const accountActivity = [
  {
    id: 1,
    title: "Last successful login",
    description: "Agent portal session",
    date: "November 30, 2026",
    time: "09:02 AM",
    status: "Successful",
  },
  {
    id: 2,
    title: "Profile information updated",
    description: "Agent profile",
    date: "November 28, 2026",
    time: "02:35 PM",
    status: "Successful",
  },
  {
    id: 3,
    title: "Recommendation submitted",
    description: "MG-2026-00108",
    date: "November 29, 2026",
    time: "01:10 PM",
    status: "Successful",
  },
];

function Settings() {
  const [settings, setSettings] = useState(defaultSettings);
  const [activeSection, setActiveSection] = useState("preferences");
  const [savedMessage, setSavedMessage] = useState("");
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPasswords, setShowPasswords] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return;

    try {
      const parsed = JSON.parse(saved);

      setSettings({
        notifications: {
          ...defaultSettings.notifications,
          ...(parsed.notifications || {}),
        },
        security: {
          ...defaultSettings.security,
          ...(parsed.security || {}),
        },
        work: {
          ...defaultSettings.work,
          ...(parsed.work || {}),
        },
      });
    } catch {
      setSettings(defaultSettings);
    }
  }, []);

  const updateSetting = (section, key, value) => {
    setSettings((current) => ({
      ...current,
      [section]: {
        ...current[section],
        [key]: value,
      },
    }));
  };

  const saveSettings = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));

    setSavedMessage("Your preferences have been saved.");

    setTimeout(() => {
      setSavedMessage("");
    }, 3500);
  };

  const handlePasswordChange = (event) => {
    event.preventDefault();

    if (
      !passwordData.currentPassword ||
      !passwordData.newPassword ||
      !passwordData.confirmPassword
    ) {
      alert("Please complete all password fields.");
      return;
    }

    if (passwordData.newPassword.length < 8) {
      alert("Your new password must contain at least 8 characters.");
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert("Your new passwords do not match.");
      return;
    }

    alert(
      "Password changes are not connected yet. This feature will be activated when backend authentication is implemented."
    );

    setPasswordData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });

    setShowPasswordForm(false);
  };

  const handleSignOut = () => {
    const confirmed = window.confirm(
      "Are you sure you want to sign out?"
    );

    if (!confirmed) return;

    alert(
      "Demo mode: Sign-out is not connected to an authentication session yet."
    );
  };

  const notificationOptions = [
    {
      key: "customerAssignments",
      title: "Customer assignments",
      description: "When a new customer is assigned to your district.",
    },
    {
      key: "verificationReminders",
      title: "Verification reminders",
      description: "Reminders about pending customer verifications.",
    },
    {
      key: "fieldVisitUpdates",
      title: "Field visit updates",
      description: "Changes to your scheduled customer visits.",
    },
    {
      key: "assessmentUpdates",
      title: "Credit assessment updates",
      description: "Updates concerning your customer assessments.",
    },
    {
      key: "recommendationUpdates",
      title: "Recommendation updates",
      description: "When submitted recommendations are reviewed.",
    },
    {
      key: "operationsAnnouncements",
      title: "Operations announcements",
      description: "Important messages from the Operations team.",
    },
    {
      key: "emailNotifications",
      title: "Email notifications",
      description: "Receive supported account notifications by email.",
    },
    {
      key: "smsNotifications",
      title: "SMS notifications",
      description: "Receive supported account notifications by SMS.",
    },
  ];

  const sections = [
    { id: "preferences", label: "Preferences", icon: "⚙" },
    { id: "notifications", label: "Notifications", icon: "🔔" },
    { id: "security", label: "Security", icon: "🔐" },
    { id: "work", label: "Work preferences", icon: "📍" },
    { id: "activity", label: "Account activity", icon: "◷" },
  ];

  const renderToggle = (checked, onChange) => (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className={`mg-agent-setting-switch ${
        checked ? "active" : ""
      }`}
      onClick={() => onChange(!checked)}
    >
      <span />
    </button>
  );

  return (
    <DashboardLayout
      activePage="Settings"
      role="agent"
      user={{ name: "Michael Adeyemi" }}
    >
      <div className="mg-agent-settings-page">
        <div className="mg-page-heading">
          <span className="mg-section-eyebrow">Account Control</span>
          <h1>Settings</h1>
          <p>
            Manage your agent account, notification preferences,
            security and field-work settings.
          </p>
        </div>

        {savedMessage && (
          <div className="mg-agent-settings-success">
            <span>✓</span>
            {savedMessage}
          </div>
        )}

        <div className="mg-agent-settings-layout">
          <aside className="mg-agent-settings-sidebar">
            <div className="mg-agent-settings-account">
              <div className="mg-agent-settings-avatar">MA</div>

              <div>
                <strong>Michael Adeyemi</strong>
                <span>District Agent</span>
              </div>
            </div>

            <nav>
              {sections.map((section) => (
                <button
                  type="button"
                  key={section.id}
                  className={
                    activeSection === section.id ? "active" : ""
                  }
                  onClick={() => setActiveSection(section.id)}
                >
                  <span>{section.icon}</span>
                  {section.label}
                  <span className="mg-agent-settings-nav-arrow">
                    ›
                  </span>
                </button>
              ))}
            </nav>

            <div className="mg-agent-settings-sidebar-footer">
              <span>Agent ID</span>
              <strong>MG-AG-0018</strong>
              <span>Abule Egba District</span>
            </div>
          </aside>

          <main className="mg-agent-settings-content">

            {/* PREFERENCES */}

            {activeSection === "preferences" && (
              <section className="mg-agent-settings-section">
                <div className="mg-agent-settings-section-heading">
                  <div>
                    <h2>General preferences</h2>
                    <p>
                      Manage your basic account experience.
                    </p>
                  </div>
                </div>

                <div className="mg-agent-settings-card">
                  <div className="mg-agent-settings-row">
                    <div>
                      <strong>Account information</strong>
                      <p>
                        Review your personal and employment information.
                      </p>
                    </div>

                    <Link
                      to="/agent/profile"
                      className="mg-agent-settings-link"
                    >
                      View profile →
                    </Link>
                  </div>

                  <div className="mg-agent-settings-row">
                    <div>
                      <strong>Preferred language</strong>
                      <p>
                        Choose the language used in your account experience.
                      </p>
                    </div>

                    <select
                      value={settings.work.preferredLanguage}
                      onChange={(event) =>
                        updateSetting(
                          "work",
                          "preferredLanguage",
                          event.target.value
                        )
                      }
                    >
                      <option>English</option>
                      <option>Yoruba</option>
                      <option>Igbo</option>
                      <option>Hausa</option>
                    </select>
                  </div>

                  <div className="mg-agent-settings-row">
                    <div>
                      <strong>Email activity summary</strong>
                      <p>
                        Receive a summary of your work activity.
                      </p>
                    </div>

                    {renderToggle(
                      settings.work.emailSummary,
                      (value) =>
                        updateSetting("work", "emailSummary", value)
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* NOTIFICATIONS */}

            {activeSection === "notifications" && (
              <section className="mg-agent-settings-section">
                <div className="mg-agent-settings-section-heading">
                  <div>
                    <h2>Notification preferences</h2>
                    <p>
                      Choose which agent updates you want to receive.
                    </p>
                  </div>
                </div>

                <div className="mg-agent-settings-card">
                  {notificationOptions.map((option) => (
                    <div
                      className="mg-agent-settings-row"
                      key={option.key}
                    >
                      <div>
                        <strong>{option.title}</strong>
                        <p>{option.description}</p>
                      </div>

                      {renderToggle(
                        settings.notifications[option.key],
                        (value) =>
                          updateSetting(
                            "notifications",
                            option.key,
                            value
                          )
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* SECURITY */}

            {activeSection === "security" && (
              <section className="mg-agent-settings-section">
                <div className="mg-agent-settings-section-heading">
                  <div>
                    <h2>Security settings</h2>
                    <p>
                      Manage your account protection preferences.
                    </p>
                  </div>
                </div>

                <div className="mg-agent-settings-card">
                  <div className="mg-agent-settings-row">
                    <div>
                      <strong>Login alerts</strong>
                      <p>
                        Get notified when a new login occurs on your account.
                      </p>
                    </div>

                    {renderToggle(
                      settings.security.loginAlerts,
                      (value) =>
                        updateSetting("security", "loginAlerts", value)
                    )}
                  </div>

                  <div className="mg-agent-settings-row">
                    <div>
                      <strong>Two-factor authentication</strong>
                      <p>
                        Add another verification step when signing in.
                      </p>
                    </div>

                    {renderToggle(
                      settings.security.twoFactorEnabled,
                      (value) =>
                        updateSetting(
                          "security",
                          "twoFactorEnabled",
                          value
                        )
                    )}
                  </div>
                </div>

                <div className="mg-agent-settings-card mg-agent-password-card">
                  <div className="mg-agent-settings-row">
                    <div>
                      <strong>Password</strong>
                      <p>
                        Keep your account password secure and updated.
                      </p>
                    </div>

                    <button
                      type="button"
                      className="mg-agent-settings-link"
                      onClick={() =>
                        setShowPasswordForm((current) => !current)
                      }
                    >
                      {showPasswordForm ? "Cancel" : "Change password"}
                    </button>
                  </div>

                  {showPasswordForm && (
                    <form
                      className="mg-agent-password-form"
                      onSubmit={handlePasswordChange}
                    >
                      <label>
                        Current password
                        <input
                          type={showPasswords ? "text" : "password"}
                          value={passwordData.currentPassword}
                          onChange={(event) =>
                            setPasswordData((current) => ({
                              ...current,
                              currentPassword: event.target.value,
                            }))
                          }
                        />
                      </label>

                      <label>
                        New password
                        <input
                          type={showPasswords ? "text" : "password"}
                          value={passwordData.newPassword}
                          onChange={(event) =>
                            setPasswordData((current) => ({
                              ...current,
                              newPassword: event.target.value,
                            }))
                          }
                        />
                      </label>

                      <label>
                        Confirm new password
                        <input
                          type={showPasswords ? "text" : "password"}
                          value={passwordData.confirmPassword}
                          onChange={(event) =>
                            setPasswordData((current) => ({
                              ...current,
                              confirmPassword: event.target.value,
                            }))
                          }
                        />
                      </label>

                      <label className="mg-agent-password-show">
                        <input
                          type="checkbox"
                          checked={showPasswords}
                          onChange={(event) =>
                            setShowPasswords(event.target.checked)
                          }
                        />
                        Show passwords
                      </label>

                      <button
                        type="submit"
                        className="mg-primary-button"
                      >
                        Continue
                      </button>

                      <p className="mg-agent-settings-demo-note">
                        Demo only: this form does not change or store
                        your password.
                      </p>
                    </form>
                  )}
                </div>
              </section>
            )}

            {/* WORK PREFERENCES */}

            {activeSection === "work" && (
              <section className="mg-agent-settings-section">
                <div className="mg-agent-settings-section-heading">
                  <div>
                    <h2>Work preferences</h2>
                    <p>
                      Set your preferred working arrangements.
                    </p>
                  </div>
                </div>

                <div className="mg-agent-settings-card">
                  <div className="mg-agent-settings-field">
                    <label>Preferred customer contact method</label>

                    <select
                      value={settings.work.preferredContactMethod}
                      onChange={(event) =>
                        updateSetting(
                          "work",
                          "preferredContactMethod",
                          event.target.value
                        )
                      }
                    >
                      <option>Phone call</option>
                      <option>SMS</option>
                      <option>WhatsApp</option>
                      <option>In-person visit</option>
                    </select>
                  </div>

                  <div className="mg-agent-settings-field">
                    <label>Current availability</label>

                    <select
                      value={settings.work.availability}
                      onChange={(event) =>
                        updateSetting(
                          "work",
                          "availability",
                          event.target.value
                        )
                      }
                    >
                      <option>Available</option>
                      <option>Busy</option>
                      <option>On leave</option>
                    </select>

                    <small>
                      This is a demo preference and does not change
                      your actual assignment eligibility.
                    </small>
                  </div>

                  <div className="mg-agent-settings-field">
                    <label>Preferred daily field visit target</label>

                    <select
                      value={settings.work.dailyVisitTarget}
                      onChange={(event) =>
                        updateSetting(
                          "work",
                          "dailyVisitTarget",
                          event.target.value
                        )
                      }
                    >
                      <option value="3">3 visits</option>
                      <option value="5">5 visits</option>
                      <option value="7">7 visits</option>
                      <option value="10">10 visits</option>
                    </select>
                  </div>

                  <div className="mg-agent-settings-info">
                    <span>📍</span>

                    <div>
                      <strong>Assigned district</strong>
                      <p>
                        Abule Egba, Lagos
                      </p>
                      <small>
                        District assignments are managed by Operations.
                        You cannot change your assigned district here.
                      </small>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* ACCOUNT ACTIVITY */}

            {activeSection === "activity" && (
              <section className="mg-agent-settings-section">
                <div className="mg-agent-settings-section-heading">
                  <div>
                    <h2>Account activity</h2>
                    <p>
                      Review recent activity associated with your account.
                    </p>
                  </div>
                </div>

                <div className="mg-agent-settings-card">
                  <div className="mg-agent-activity-list">
                    {accountActivity.map((activity) => (
                      <div
                        className="mg-agent-activity-item"
                        key={activity.id}
                      >
                        <div className="mg-agent-activity-icon">
                          ✓
                        </div>

                        <div className="mg-agent-activity-details">
                          <strong>{activity.title}</strong>
                          <p>{activity.description}</p>

                          <span>
                            {activity.date} · {activity.time}
                          </span>
                        </div>

                        <span className="mg-agent-activity-status">
                          {activity.status}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mg-agent-settings-demo-note">
                    Activity shown here is sample data. A production
                    audit trail will be generated and maintained by
                    the backend.
                  </div>
                </div>
              </section>
            )}

            <div className="mg-agent-settings-save-bar">
              <span>
                Changes are saved locally in this prototype.
              </span>

              <button
                type="button"
                className="mg-primary-button"
                onClick={saveSettings}
              >
                Save changes
              </button>
            </div>

          </main>
        </div>

        <div className="mg-agent-settings-danger-zone">
          <div>
            <span className="mg-agent-danger-label">
              ACCOUNT SESSION
            </span>

            <h3>Sign out of your account</h3>

            <p>
              End your current session when you are finished working.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
          >
            Sign out
          </button>
        </div>

        <div className="mg-agent-settings-demo-banner">
          <strong>Prototype notice</strong>

          <p>
            These settings currently demonstrate the interface and
            local preference storage. Two-factor authentication,
            password updates, login alerts, email/SMS delivery and
            session termination require backend integration.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Settings;

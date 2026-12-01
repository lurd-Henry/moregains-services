import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout.jsx";

import {
  initialAgentNotifications,
  agentNotificationCategories,
  formatAgentNotificationDate,
  formatAgentNotificationTime,
} from "../../data/agentNotifications";

const STORAGE_KEY = "moregains_agent_notifications";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      try {
        setNotifications(JSON.parse(saved));
        return;
      } catch {
        // Fall back to demo notifications.
      }
    }

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(initialAgentNotifications)
    );

    setNotifications(initialAgentNotifications);
  }, []);

  useEffect(() => {
    if (notifications.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
    }
  }, [notifications]);

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  const importantCount = notifications.filter(
    (notification) => notification.important
  ).length;

  const filteredNotifications = useMemo(() => {
    const query = search.trim().toLowerCase();

    return notifications.filter((notification) => {
      const matchesCategory =
        activeCategory === "All" ||
        notification.category === activeCategory;

      const searchableText = `
        ${notification.title}
        ${notification.message}
        ${notification.category}
      `.toLowerCase();

      const matchesSearch =
        !query || searchableText.includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [notifications, activeCategory, search]);

  const markAsRead = (id) => {
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id
          ? { ...notification, read: true }
          : notification
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications((current) =>
      current.map((notification) => ({
        ...notification,
        read: true,
      }))
    );
  };

  const deleteNotification = (id) => {
    setNotifications((current) =>
      current.filter((notification) => notification.id !== id)
    );

    if (expandedId === id) {
      setExpandedId(null);
    }
  };

  const toggleNotification = (notification) => {
    setExpandedId((current) =>
      current === notification.id ? null : notification.id
    );

    if (!notification.read) {
      markAsRead(notification.id);
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case "customer":
        return "👤";
      case "verification":
        return "✓";
      case "visit":
        return "📍";
      case "assessment":
        return "📊";
      case "recommendation":
        return "📝";
      case "operations":
        return "📢";
      default:
        return "🔔";
    }
  };

  return (
    <DashboardLayout
      activePage="Notifications"
      role="agent"
      user={{ name: "Michael Adeyemi" }}
    >
      <div className="mg-agent-notifications-page">
        <div className="mg-page-heading mg-agent-notifications-heading">
          <div>
            <span className="mg-section-eyebrow">Agent Centre</span>

            <h1>Notifications</h1>

            <p>
              Stay on top of customer assignments, field work, assessments
              and operational updates.
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              className="mg-secondary-button"
              onClick={markAllAsRead}
            >
              Mark all as read
            </button>
          )}
        </div>

        <div className="mg-agent-notification-stats">
          <div className="mg-agent-notification-stat">
            <span className="mg-agent-notification-stat-icon">🔔</span>

            <div>
              <strong>{notifications.length}</strong>
              <span>Total notifications</span>
            </div>
          </div>

          <div className="mg-agent-notification-stat">
            <span className="mg-agent-notification-stat-icon unread">
              ●
            </span>

            <div>
              <strong>{unreadCount}</strong>
              <span>Unread</span>
            </div>
          </div>

          <div className="mg-agent-notification-stat">
            <span className="mg-agent-notification-stat-icon important">
              !
            </span>

            <div>
              <strong>{importantCount}</strong>
              <span>Important</span>
            </div>
          </div>
        </div>

        <div className="mg-agent-notification-toolbar">
          <div className="mg-agent-notification-search">
            <span>⌕</span>

            <input
              type="search"
              placeholder="Search notifications..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="mg-agent-notification-filters">
            {agentNotificationCategories.map((category) => (
              <button
                key={category}
                type="button"
                className={
                  activeCategory === category
                    ? "active"
                    : ""
                }
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="mg-agent-notification-list">
          {filteredNotifications.length === 0 ? (
            <div className="mg-agent-notification-empty">
              <div className="mg-agent-notification-empty-icon">
                🔕
              </div>

              <h2>No notifications found</h2>

              <p>
                Try changing your search or notification category.
              </p>
            </div>
          ) : (
            filteredNotifications.map((notification) => {
              const expanded = expandedId === notification.id;

              return (
                <article
                  key={notification.id}
                  className={`mg-agent-notification-card ${
                    !notification.read ? "unread" : ""
                  } ${notification.important ? "important" : ""}`}
                >
                  <button
                    type="button"
                    className="mg-agent-notification-main"
                    onClick={() => toggleNotification(notification)}
                  >
                    <div className="mg-agent-notification-icon">
                      {getNotificationIcon(notification.type)}
                    </div>

                    <div className="mg-agent-notification-content">
                      <div className="mg-agent-notification-top">
                        <span className="mg-agent-notification-category">
                          {notification.category}
                        </span>

                        {!notification.read && (
                          <span className="mg-agent-unread-dot">
                            New
                          </span>
                        )}

                        {notification.important && (
                          <span className="mg-agent-important-badge">
                            Important
                          </span>
                        )}
                      </div>

                      <h3>{notification.title}</h3>

                      <p>{notification.message}</p>

                      <div className="mg-agent-notification-meta">
                        <span>
                          {formatAgentNotificationDate(
                            notification.date
                          )}
                        </span>

                        <span>•</span>

                        <span>
                          {formatAgentNotificationTime(
                            notification.time
                          )}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`mg-agent-notification-chevron ${
                        expanded ? "expanded" : ""
                      }`}
                    >
                      ›
                    </span>
                  </button>

                  {expanded && (
                    <div className="mg-agent-notification-expanded">
                      <p>{notification.message}</p>

                      <div className="mg-agent-notification-actions">
                        {notification.link && (
                          <Link
                            to={notification.link}
                            className="mg-primary-button"
                          >
                            Open Related Page →
                          </Link>
                        )}

                        <button
                          type="button"
                          className="mg-secondary-button mg-danger-outline"
                          onClick={() =>
                            deleteNotification(notification.id)
                          }
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>

        <div className="mg-agent-notification-demo">
          <span>Demo mode</span>

          <p>
            These notifications are stored locally for the portfolio
            prototype. In production, they will come from the Moregains
            backend and be tied to the authenticated agent account.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Notifications;

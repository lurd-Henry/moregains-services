import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bell,
  CheckCheck,
  Trash2,
  Search,
  FileText,
  Wallet,
  UserRound,
  ShieldCheck,
  Info,
  ChevronDown,
  ChevronUp,
  CircleAlert,
  Inbox,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout.jsx";

import {
  initialNotifications,
  formatNotificationDate,
  getNotificationTime,
} from "../../data/notifications";

const STORAGE_KEY = "moregains_customer_notifications";

const categoryIcons = {
  Applications: FileText,
  Repayments: Wallet,
  Account: UserRound,
  Verification: ShieldCheck,
  General: Info,
};

function Notifications() {
  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      return saved
        ? JSON.parse(saved)
        : initialNotifications;
    } catch {
      return initialNotifications;
    }
  });

  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(notifications)
    );
  }, [notifications]);

  const unreadCount = notifications.filter(
    (item) => !item.read
  ).length;

  const categories = [
    "All",
    "Applications",
    "Repayments",
    "Account",
    "Verification",
    "General",
  ];

  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) => {
      const matchesCategory =
        filter === "All" || item.category === filter;

      const matchesSearch =
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.message.toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [notifications, filter, search]);

  const markAsRead = (id) => {
    setNotifications((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, read: true } : item
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications((previous) =>
      previous.map((item) => ({ ...item, read: true }))
    );
  };

  const deleteNotification = (id) => {
    setNotifications((previous) =>
      previous.filter((item) => item.id !== id)
    );

    if (expandedId === id) {
      setExpandedId(null);
    }
  };

  const toggleNotification = (notification) => {
    const isOpening = expandedId !== notification.id;

    setExpandedId(isOpening ? notification.id : null);

    if (isOpening && !notification.read) {
      markAsRead(notification.id);
    }
  };

  const getCategoryIcon = (category) => {
    return categoryIcons[category] || Info;
  };

  const getCategoryCount = (category) => {
    if (category === "All") return notifications.length;

    return notifications.filter(
      (item) => item.category === category
    ).length;
  };

  return (
    <DashboardLayout
      role="customer"
      activePage="Notifications"
    >
      <div className="mg-page-heading mg-notification-heading">
        <div>
          <span className="mg-eyebrow">STAY UPDATED</span>
          <h1>Notifications</h1>
          <p>
            Important updates about your account, applications
            and repayments.
          </p>
        </div>

        <div className="mg-notification-heading-icon">
          <Bell size={23} />
          {unreadCount > 0 && (
            <span>{unreadCount}</span>
          )}
        </div>
      </div>

      <section className="mg-notification-overview">
        <div>
          <div className="mg-notification-overview-icon">
            <Bell size={20} />
          </div>

          <div>
            <span>Total notifications</span>
            <h2>{notifications.length}</h2>
          </div>
        </div>

        <div>
          <div className="mg-notification-overview-icon unread">
            <CircleAlert size={20} />
          </div>

          <div>
            <span>Unread notifications</span>
            <h2>{unreadCount}</h2>
          </div>
        </div>

        <div>
          <div className="mg-notification-overview-icon read">
            <CheckCheck size={20} />
          </div>

          <div>
            <span>Read notifications</span>
            <h2>{notifications.length - unreadCount}</h2>
          </div>
        </div>
      </section>

      <section className="mg-notification-section">
        <div className="mg-notification-toolbar">
          <div>
            <h2>Your inbox</h2>
            <p>
              {unreadCount > 0
                ? `You have ${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}.`
                : "You're all caught up."}
            </p>
          </div>

          <button
            className="mg-mark-all-button"
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
          >
            <CheckCheck size={16} />
            Mark all as read
          </button>
        </div>

        <div className="mg-notification-controls">
          <div className="mg-notification-search">
            <Search size={17} />
            <input
              type="search"
              placeholder="Search notifications..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="mg-notification-filters">
            {categories.map((category) => (
              <button
                key={category}
                className={
                  filter === category ? "selected" : ""
                }
                onClick={() => setFilter(category)}
              >
                {category}
                <span>{getCategoryCount(category)}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mg-notification-list">
          {filteredNotifications.length > 0 ? (
            filteredNotifications.map((notification) => {
              const Icon = getCategoryIcon(
                notification.category
              );

              const isExpanded =
                expandedId === notification.id;

              return (
                <article
                  key={notification.id}
                  className={`mg-notification-item ${
                    !notification.read ? "unread" : ""
                  } ${isExpanded ? "expanded" : ""}`}
                >
                  <div className="mg-notification-item-icon">
                    <Icon size={20} />
                  </div>

                  <div className="mg-notification-content">
                    <button
                      className="mg-notification-main"
                      onClick={() =>
                        toggleNotification(notification)
                      }
                    >
                      <div className="mg-notification-title-row">
                        <h3>{notification.title}</h3>

                        {!notification.read && (
                          <span className="mg-unread-dot" />
                        )}

                        {notification.important && (
                          <span className="mg-important-label">
                            Important
                          </span>
                        )}
                      </div>

                      <p>{notification.message}</p>

                      <div className="mg-notification-meta">
                        <span>{notification.category}</span>
                        <span>
                          {getNotificationTime(notification.date)}
                        </span>
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="mg-notification-expanded">
                        <p>{notification.message}</p>

                        <span>
                          Received:{" "}
                          {formatNotificationDate(
                            notification.date
                          )}
                        </span>

                        <div className="mg-notification-expanded-actions">
                          <Link
                            to={
                              notification.category === "Repayments"
                                ? "/dashboard/repayments"
                                : notification.category === "Applications"
                                ? "/dashboard/applications"
                                : notification.category === "Account"
                                ? "/dashboard/profile"
                                : "/dashboard"
                            }
                          >
                            View related page
                          </Link>

                          <button
                            onClick={() =>
                              deleteNotification(notification.id)
                            }
                          >
                            <Trash2 size={15} />
                            Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mg-notification-actions">
                    <span>
                      {getNotificationTime(notification.date)}
                    </span>

                    <button
                      onClick={() =>
                        toggleNotification(notification)
                      }
                      aria-label={
                        isExpanded
                          ? "Collapse notification"
                          : "Expand notification"
                      }
                    >
                      {isExpanded ? (
                        <ChevronUp size={17} />
                      ) : (
                        <ChevronDown size={17} />
                      )}
                    </button>
                  </div>
                </article>
              );
            })
          ) : (
            <div className="mg-notification-empty">
              <Inbox size={35} />
              <h3>No notifications found</h3>
              <p>
                Try another category or search for something else.
              </p>
            </div>
          )}
        </div>

        {notifications.length > 0 && (
          <div className="mg-notification-footer">
            Showing {filteredNotifications.length} of{" "}
            {notifications.length} notifications
          </div>
        )}
      </section>
    </DashboardLayout>
  );
}

export default Notifications;

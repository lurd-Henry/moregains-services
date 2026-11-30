import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout.jsx";
import {
  initialTickets,
  supportFAQs,
  formatSupportDate,
} from "../../data/support.js";

const STORAGE_KEY = "moregains_customer_support";

function Support() {
  const navigate = useNavigate();

  const [tickets, setTickets] = useState([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [openFAQ, setOpenFAQ] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    subject: "",
    category: "",
    priority: "Medium",
    message: "",
  });

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      try {
        setTickets(JSON.parse(saved));
      } catch {
        setTickets(initialTickets);
      }
    } else {
      setTickets(initialTickets);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initialTickets));
    }
  }, []);

  const saveTickets = (updated) => {
    setTickets(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const createTicket = (event) => {
    event.preventDefault();

    if (
      !form.subject.trim() ||
      !form.category ||
      !form.message.trim()
    ) {
      alert("Please complete all required fields.");
      return;
    }

    const now = new Date().toISOString();

    const ticket = {
      id: `MG-SUP-${Math.floor(10000 + Math.random() * 89999)}`,
      subject: form.subject.trim(),
      category: form.category,
      priority: form.priority,
      status: "Open",
      createdAt: now,
      updatedAt: now,
      messages: [
        {
          id: Date.now(),
          sender: "customer",
          name: "Henry Lawson",
          message: form.message.trim(),
          date: now,
        },
      ],
    };

    saveTickets([ticket, ...tickets]);

    setForm({
      subject: "",
      category: "",
      priority: "Medium",
      message: "",
    });

    setShowForm(false);

    navigate(`/dashboard/support/${ticket.id}`);
  };

  const filteredTickets = tickets.filter((ticket) => {
    const matchesFilter =
      filter === "All" || ticket.status === filter;

    const matchesSearch =
      ticket.subject.toLowerCase().includes(search.toLowerCase()) ||
      ticket.id.toLowerCase().includes(search.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const openCount = tickets.filter(
    (ticket) => ticket.status === "Open"
  ).length;

  const progressCount = tickets.filter(
    (ticket) => ticket.status === "In Progress"
  ).length;

  const resolvedCount = tickets.filter(
    (ticket) => ticket.status === "Resolved"
  ).length;

  return (
    <DashboardLayout activePage="Support Centre" role="customer">
      <div className="mg-support-page">

        <div className="mg-page-heading">
          <div>
            <span className="mg-support-eyebrow">WE'RE HERE TO HELP</span>
            <h1>Support Centre</h1>
            <p>Questions, concerns or feedback? We're listening.</p>
          </div>

          <button
            className="mg-support-primary-button"
            onClick={() => setShowForm(!showForm)}
          >
            + Create Ticket
          </button>
        </div>

        <div className="mg-support-banner">
          <div>
            <span>NEED A HAND?</span>
            <h2>Let's get things sorted.</h2>
            <p>
              Create a support request and keep track of every conversation
              in one place.
            </p>
          </div>

          <div className="mg-support-banner-icon">🎧</div>
        </div>

        {/* Statistics */}

        <div className="mg-support-stats">
          <div>
            <span>Total Tickets</span>
            <strong>{tickets.length}</strong>
          </div>

          <div>
            <span>Open</span>
            <strong>{openCount}</strong>
          </div>

          <div>
            <span>In Progress</span>
            <strong>{progressCount}</strong>
          </div>

          <div>
            <span>Resolved</span>
            <strong>{resolvedCount}</strong>
          </div>
        </div>

        {/* Ticket form */}

        {showForm && (
          <section className="mg-support-card">
            <div className="mg-support-section-heading">
              <div>
                <h2>Create a Support Ticket</h2>
                <p>Tell us how we can help you.</p>
              </div>

              <button
                className="mg-support-close"
                onClick={() => setShowForm(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={createTicket}>
              <div className="mg-support-form-grid">
                <div className="mg-support-field">
                  <label>Subject *</label>
                  <input
                    value={form.subject}
                    onChange={(event) =>
                      setForm({ ...form, subject: event.target.value })
                    }
                    placeholder="Briefly describe your issue"
                    required
                  />
                </div>

                <div className="mg-support-field">
                  <label>Category *</label>
                  <select
                    value={form.category}
                    onChange={(event) =>
                      setForm({ ...form, category: event.target.value })
                    }
                    required
                  >
                    <option value="">Select a category</option>
                    <option>Loan Application</option>
                    <option>Repayments</option>
                    <option>Account Access</option>
                    <option>Profile Verification</option>
                    <option>Business Information</option>
                    <option>Technical Issue</option>
                    <option>General Enquiry</option>
                    <option>Other</option>
                  </select>
                </div>

                <div className="mg-support-field">
                  <label>Priority</label>
                  <select
                    value={form.priority}
                    onChange={(event) =>
                      setForm({ ...form, priority: event.target.value })
                    }
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </div>

                <div className="mg-support-field full">
                  <label>Message *</label>
                  <textarea
                    rows="5"
                    value={form.message}
                    onChange={(event) =>
                      setForm({ ...form, message: event.target.value })
                    }
                    placeholder="Explain your issue in detail..."
                    required
                  />
                </div>
              </div>

              <div className="mg-support-form-actions">
                <button
                  type="button"
                  className="mg-support-secondary-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="mg-support-primary-button"
                >
                  Submit Ticket
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Tickets */}

        <section className="mg-support-card">
          <div className="mg-support-section-heading">
            <div>
              <h2>My Support Tickets</h2>
              <p>Track your enquiries and support conversations.</p>
            </div>
          </div>

          <div className="mg-support-toolbar">
            <input
              type="search"
              placeholder="Search tickets..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            >
              <option>All</option>
              <option>Open</option>
              <option>In Progress</option>
              <option>Resolved</option>
            </select>
          </div>

          <div className="mg-support-ticket-list">
            {filteredTickets.length > 0 ? (
              filteredTickets.map((ticket) => (
                <Link
                  to={`/dashboard/support/${ticket.id}`}
                  className="mg-support-ticket"
                  key={ticket.id}
                >
                  <div className="mg-support-ticket-main">
                    <div className="mg-support-ticket-icon">✉</div>

                    <div>
                      <h3>{ticket.subject}</h3>
                      <p>
                        {ticket.id} · {ticket.category}
                      </p>
                    </div>
                  </div>

                  <div className="mg-support-ticket-meta">
                    <span className={`mg-support-status ${ticket.status.toLowerCase().replace(" ", "-")}`}>
                      {ticket.status}
                    </span>

                    <small>{formatSupportDate(ticket.updatedAt)}</small>
                  </div>

                  <span className="mg-support-ticket-arrow">›</span>
                </Link>
              ))
            ) : (
              <div className="mg-support-empty">
                <span>📭</span>
                <h3>No tickets found</h3>
                <p>Try another search or create a new support ticket.</p>
              </div>
            )}
          </div>
        </section>

        {/* FAQs */}

        <section className="mg-support-card">
          <div className="mg-support-section-heading">
            <div>
              <h2>Frequently Asked Questions</h2>
              <p>Quick answers to common questions.</p>
            </div>
          </div>

          <div className="mg-support-faqs">
            {supportFAQs.map((faq, index) => (
              <div className="mg-support-faq" key={index}>
                <button
                  onClick={() =>
                    setOpenFAQ(openFAQ === index ? null : index)
                  }
                >
                  <span>{faq.question}</span>
                  <strong>{openFAQ === index ? "−" : "+"}</strong>
                </button>

                {openFAQ === index && (
                  <p>{faq.answer}</p>
                )}
              </div>
            ))}
          </div>
        </section>

        <div className="mg-support-contact">
          <div>
            <h3>Still need help?</h3>
            <p>Our support team will be happy to assist you.</p>
          </div>

          <span>Moregains Support · Contact details coming soon</span>
        </div>

        <p className="mg-support-demo-note">
          Support tickets are currently stored locally for demonstration.
          Live ticket routing and agent replies will be connected to the API.
        </p>

      </div>
    </DashboardLayout>
  );
}

export default Support;

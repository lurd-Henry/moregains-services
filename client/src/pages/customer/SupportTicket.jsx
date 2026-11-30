import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout.jsx";
import {
  initialTickets,
  formatSupportDate,
  formatSupportTime,
} from "../../data/support.js";

const STORAGE_KEY = "moregains_customer_support";

function SupportTicket() {
  const { id } = useParams();

  const [tickets, setTickets] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);

    try {
      setTickets(saved ? JSON.parse(saved) : initialTickets);
    } catch {
      setTickets(initialTickets);
    }
  }, []);

  const ticket = tickets.find((item) => item.id === id);

  const sendMessage = (event) => {
    event.preventDefault();

    if (!message.trim() || !ticket) return;

    const now = new Date().toISOString();

    const updatedTicket = {
      ...ticket,
      updatedAt: now,
      status: ticket.status === "Resolved" ? "Open" : ticket.status,
      messages: [
        ...ticket.messages,
        {
          id: Date.now(),
          sender: "customer",
          name: "Henry Lawson",
          message: message.trim(),
          date: now,
        },
      ],
    };

    const updatedTickets = tickets.map((item) =>
      item.id === id ? updatedTicket : item
    );

    setTickets(updatedTickets);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTickets));
    setMessage("");
  };

  if (!ticket) {
    return (
      <DashboardLayout activePage="Support Centre" role="customer">
        <div className="mg-support-page">
          <div className="mg-support-card mg-support-not-found">
            <h2>Ticket not found</h2>
            <p>We couldn't find this support ticket.</p>
            <Link to="/dashboard/support">Back to Support Centre</Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout activePage="Support Centre" role="customer">
      <div className="mg-support-page">

        <Link to="/dashboard/support" className="mg-support-back-link">
          ← Back to Support Centre
        </Link>

        <div className="mg-page-heading mg-support-detail-heading">
          <div>
            <span className="mg-support-eyebrow">SUPPORT REQUEST</span>
            <h1>{ticket.subject}</h1>
            <p>{ticket.id}</p>
          </div>

          <span className={`mg-support-status ${ticket.status.toLowerCase().replace(" ", "-")}`}>
            {ticket.status}
          </span>
        </div>

        <div className="mg-support-detail-grid">

          <section className="mg-support-card mg-support-conversation">
            <div className="mg-support-section-heading">
              <div>
                <h2>Conversation</h2>
                <p>Messages relating to your support request.</p>
              </div>
            </div>

            <div className="mg-support-messages">
              {ticket.messages.map((item) => (
                <div
                  key={item.id}
                  className={`mg-support-message ${item.sender === "customer" ? "customer" : "support"}`}
                >
                  <div className="mg-support-message-avatar">
                    {item.sender === "customer" ? "HL" : "MG"}
                  </div>

                  <div className="mg-support-message-content">
                    <div className="mg-support-message-heading">
                      <strong>{item.name}</strong>
                      <span>
                        {formatSupportDate(item.date)} · {formatSupportTime(item.date)}
                      </span>
                    </div>

                    <p>{item.message}</p>
                  </div>
                </div>
              ))}
            </div>

            {ticket.status !== "Resolved" ? (
              <form
                className="mg-support-reply-form"
                onSubmit={sendMessage}
              >
                <textarea
                  rows="3"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Write a message..."
                />

                <button
                  type="submit"
                  className="mg-support-primary-button"
                  disabled={!message.trim()}
                >
                  Send Message
                </button>
              </form>
            ) : (
              <div className="mg-support-resolved-notice">
                This ticket has been resolved. Sending a new message will
                reopen it.
              </div>
            )}
          </section>

          <aside className="mg-support-card mg-support-ticket-details">
            <h2>Ticket Details</h2>

            <div>
              <span>Ticket ID</span>
              <strong>{ticket.id}</strong>
            </div>

            <div>
              <span>Category</span>
              <strong>{ticket.category}</strong>
            </div>

            <div>
              <span>Priority</span>
              <strong>{ticket.priority}</strong>
            </div>

            <div>
              <span>Status</span>
              <strong>{ticket.status}</strong>
            </div>

            <div>
              <span>Date Created</span>
              <strong>{formatSupportDate(ticket.createdAt)}</strong>
            </div>

            <div>
              <span>Last Updated</span>
              <strong>{formatSupportDate(ticket.updatedAt)}</strong>
            </div>
          </aside>

        </div>
      </div>
    </DashboardLayout>
  );
}

export default SupportTicket;

const { getPool } = require("../config/db");

const { createAuditLog } = require("../services/auditLogService");

const {
  createNotification,
  notifyRole
} = require("../services/notificationService");

const adminRoles = [
  "operations_admin",
  "super_admin"
];


// =========================================
// CREATE SUPPORT TICKET
// CUSTOMER
// =========================================

const createTicket = async (req, res, next) => {
  const { subject, category, message, priority = "normal" } = req.body;

  if (
    !subject ||
    !category ||
    !message ||
    typeof subject !== "string" ||
    typeof category !== "string" ||
    typeof message !== "string"
  ) {
    return res.status(400).json({
      success: false,
      message: "Subject, category and message are required."
    });
  }

  if (
    subject.trim().length > 200 ||
    message.trim().length > 5000
  ) {
    return res.status(400).json({
      success: false,
      message: "Subject or message exceeds the allowed length."
    });
  }

  const allowedPriorities = [
    "low",
    "normal",
    "high",
    "urgent"
  ];

  if (!allowedPriorities.includes(priority)) {
    return res.status(400).json({
      success: false,
      message: "Invalid ticket priority."
    });
  }

  const client = await getPool().connect();

  try {
    await client.query("BEGIN");

    const ticketNumber =
      `MG-SUP-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const ticketResult = await client.query(
      `INSERT INTO support_tickets (
        ticket_number,
        customer_id,
        subject,
        category,
        priority
      )
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *`,
      [
        ticketNumber,
        req.user.id,
        subject.trim(),
        category.trim(),
        priority
      ]
    );

    const ticket = ticketResult.rows[0];

    await client.query(
      `INSERT INTO support_messages (
        ticket_id,
        sender_id,
        message,
        sender_role
      )
      VALUES ($1, $2, $3, $4)`,
      [
        ticket.id,
        req.user.id,
        message.trim(),
        req.user.role
      ]
    );

    await createAuditLog(client, {
      userId: req.user.id,
      action: "support_ticket_created",
      entityType: "support_ticket",
      entityId: ticket.id,
      description: `Support ticket ${ticket.ticket_number} was created.`,
      oldValues: null,
      newValues: {
        subject: ticket.subject,
        category: ticket.category,
        priority: ticket.priority
      },
      ipAddress: req.ip
    });

    await notifyRole(
      "operations_admin",
      "New support ticket",
      `A new support ticket has been submitted: ${ticket.subject}.`,
      "support",
      ticket.id,
      client
    );

    await notifyRole(
      "super_admin",
      "New support ticket",
      `A new support ticket has been submitted: ${ticket.subject}.`,
      "support",
      ticket.id,
      client
    );

    await client.query("COMMIT");

    return res.status(201).json({
      success: true,
      message: "Support ticket created successfully.",
      ticket
    });

  } catch (error) {
    await client.query("ROLLBACK");
    next(error);

  } finally {
    client.release();
  }
};


// =========================================
// CUSTOMER TICKET LIST
// =========================================

const getMyTickets = async (req, res, next) => {
  try {
    const result = await getPool().query(
      `SELECT
        t.*,
        (
          SELECT COUNT(*)
          FROM support_messages m
          WHERE m.ticket_id = t.id
        ) AS message_count
      FROM support_tickets t
      WHERE t.customer_id = $1
      ORDER BY t.updated_at DESC`,
      [req.user.id]
    );

    return res.json({
      success: true,
      count: result.rowCount,
      tickets: result.rows
    });

  } catch (error) {
    next(error);
  }
};


// =========================================
// ADMIN TICKET LIST
// =========================================

const getAllTickets = async (req, res, next) => {
  try {
    const {
      status,
      priority,
      page = 1,
      limit = 20
    } = req.query;

    const currentPage = Math.max(
      1,
      Number(page) || 1
    );

    const pageLimit = Math.min(
      100,
      Math.max(1, Number(limit) || 20)
    );

    const offset = (currentPage - 1) * pageLimit;

    const conditions = [];
    const values = [];

    if (status) {
      values.push(status);
      conditions.push(`t.status = $${values.length}`);
    }

    if (priority) {
      values.push(priority);
      conditions.push(`t.priority = $${values.length}`);
    }

    const whereClause = conditions.length
      ? `WHERE ${conditions.join(" AND ")}`
      : "";

    values.push(pageLimit);
    const limitPosition = values.length;

    values.push(offset);
    const offsetPosition = values.length;

    const result = await getPool().query(
      `SELECT
        t.*,
        u.full_name AS customer_name,
        u.email AS customer_email,
        u.phone AS customer_phone,
        (
          SELECT COUNT(*)
          FROM support_messages m
          WHERE m.ticket_id = t.id
        ) AS message_count
      FROM support_tickets t
      JOIN users u ON u.id = t.customer_id
      ${whereClause}
      ORDER BY
        CASE t.priority
          WHEN 'urgent' THEN 1
          WHEN 'high' THEN 2
          WHEN 'normal' THEN 3
          ELSE 4
        END,
        t.created_at DESC
      LIMIT $${limitPosition}
      OFFSET $${offsetPosition}`,
      values
    );

    return res.json({
      success: true,
      page: currentPage,
      limit: pageLimit,
      count: result.rowCount,
      tickets: result.rows
    });

  } catch (error) {
    next(error);
  }
};


// =========================================
// GET SINGLE TICKET
// =========================================

const getTicketById = async (req, res, next) => {
  try {
    const result = await getPool().query(
      `SELECT
        t.*,
        u.full_name AS customer_name,
        u.email AS customer_email,
        u.phone AS customer_phone
      FROM support_tickets t
      JOIN users u ON u.id = t.customer_id
      WHERE t.id = $1`,
      [req.params.id]
    );

    if (!result.rowCount) {
      return res.status(404).json({
        success: false,
        message: "Support ticket not found."
      });
    }

    const ticket = result.rows[0];

    if (
      req.user.role === "customer" &&
      ticket.customer_id !== req.user.id
    ) {
      return res.status(404).json({
        success: false,
        message: "Support ticket not found."
      });
    }

    const messages = await getPool().query(
      `SELECT
        m.id,
        m.ticket_id,
        m.sender_id,
        u.full_name AS sender_name,
        m.sender_role,
        m.message,
        m.created_at
      FROM support_messages m
      JOIN users u ON u.id = m.sender_id
      WHERE m.ticket_id = $1
      ORDER BY m.created_at ASC`,
      [ticket.id]
    );

    return res.json({
      success: true,
      ticket,
      messages: messages.rows
    });

  } catch (error) {
    next(error);
  }
};


// =========================================
// REPLY TO TICKET
// CUSTOMER / ADMIN
// =========================================

const replyToTicket = async (req, res, next) => {
  const { message } = req.body;

  if (
    !message ||
    typeof message !== "string" ||
    !message.trim() ||
    message.trim().length > 5000
  ) {
    return res.status(400).json({
      success: false,
      message: "A valid message of up to 5000 characters is required."
    });
  }

  const client = await getPool().connect();

  try {
    await client.query("BEGIN");

    const ticketResult = await client.query(
      `SELECT *
       FROM support_tickets
       WHERE id = $1
       FOR UPDATE`,
      [req.params.id]
    );

    if (!ticketResult.rowCount) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Support ticket not found."
      });
    }

    const ticket = ticketResult.rows[0];

    const isAdmin = adminRoles.includes(req.user.role);

    if (!isAdmin && ticket.customer_id !== req.user.id) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Support ticket not found."
      });
    }

    if (["resolved", "closed"].includes(ticket.status)) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: "This ticket is closed. Reopen it before replying."
      });
    }

    await client.query(
      `INSERT INTO support_messages (
        ticket_id,
        sender_id,
        message,
        sender_role
      )
      VALUES ($1, $2, $3, $4)`,
      [
        ticket.id,
        req.user.id,
        message.trim(),
        req.user.role
      ]
    );

    const newStatus = isAdmin
      ? "waiting_for_customer"
      : "open";

    await client.query(
      `UPDATE support_tickets
       SET status = $1,
           updated_at = NOW()
       WHERE id = $2`,
      [newStatus, ticket.id]
    );

    const recipientId = isAdmin
      ? ticket.customer_id
      : null;

    if (recipientId) {
      await createNotification(
        recipientId,
        "Support ticket updated",
        `Support has replied to ticket ${ticket.ticket_number}.`,
        "support",
        ticket.id,
        client
      );
    } else {
      await notifyRole(
        "operations_admin",
        "Customer replied to support ticket",
        `A customer has replied to ticket ${ticket.ticket_number}.`,
        "support",
        ticket.id,
        client
      );

      await notifyRole(
        "super_admin",
        "Customer replied to support ticket",
        `A customer has replied to ticket ${ticket.ticket_number}.`,
        "support",
        ticket.id,
        client
      );
    }

    await createAuditLog(client, {
      userId: req.user.id,
      action: "support_ticket_replied",
      entityType: "support_ticket",
      entityId: ticket.id,
      description: `A reply was added to support ticket ${ticket.ticket_number}.`,
      oldValues: {
        status: ticket.status
      },
      newValues: {
        status: newStatus
      },
      ipAddress: req.ip
    });

    await client.query("COMMIT");

    return res.json({
      success: true,
      message: "Reply submitted successfully.",
      status: newStatus
    });

  } catch (error) {
    await client.query("ROLLBACK");
    next(error);

  } finally {
    client.release();
  }
};


// =========================================
// UPDATE TICKET STATUS
// ADMIN ONLY
// =========================================

const updateTicketStatus = async (req, res, next) => {
  const { status } = req.body;

  const allowedStatuses = [
    "open",
    "in_progress",
    "waiting_for_customer",
    "resolved",
    "closed"
  ];

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid support ticket status."
    });
  }

  const client = await getPool().connect();

  try {
    await client.query("BEGIN");

    const existing = await client.query(
      `SELECT *
       FROM support_tickets
       WHERE id = $1
       FOR UPDATE`,
      [req.params.id]
    );

    if (!existing.rowCount) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Support ticket not found."
      });
    }

    const previous = existing.rows[0];

    const updated = await client.query(
      `UPDATE support_tickets
       SET status = $1,
           resolved_at = CASE
             WHEN $1 = 'resolved' THEN NOW()
             WHEN $1 IN ('open', 'in_progress') THEN NULL
             ELSE resolved_at
           END,
           closed_at = CASE
             WHEN $1 = 'closed' THEN NOW()
             WHEN $1 <> 'closed' THEN NULL
             ELSE closed_at
           END,
           updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [status, req.params.id]
    );

    const ticket = updated.rows[0];

    await createAuditLog(client, {
      userId: req.user.id,
      action: "support_ticket_status_updated",
      entityType: "support_ticket",
      entityId: ticket.id,
      description: `Support ticket ${ticket.ticket_number} status changed from ${previous.status} to ${status}.`,
      oldValues: {
        status: previous.status
      },
      newValues: {
        status
      },
      ipAddress: req.ip
    });

    await createNotification(
      ticket.customer_id,
      "Support ticket status updated",
      `Your support ticket ${ticket.ticket_number} is now ${status.replace(/_/g, " ")}.`,
      "support",
      ticket.id,
      client
    );

    await client.query("COMMIT");

    return res.json({
      success: true,
      message: "Support ticket status updated successfully.",
      ticket
    });

  } catch (error) {
    await client.query("ROLLBACK");
    next(error);

  } finally {
    client.release();
  }
};


module.exports = {
  createTicket,
  getMyTickets,
  getAllTickets,
  getTicketById,
  replyToTicket,
  updateTicketStatus
};

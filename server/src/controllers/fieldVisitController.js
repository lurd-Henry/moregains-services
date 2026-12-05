const { query, getPool } = require("../config/db");

const {
  createNotification,
  notifyRole,
} = require("../services/notificationService");

const {
  createAuditLog,
} = require("../services/auditLogService");


// ==========================================
// HELPERS
// ==========================================

function getIpAddress(req) {
  return req.ip || req.socket?.remoteAddress || null;
}

async function notifyFieldVisitAdministrators(
  client,
  title,
  message,
  visitId
) {
  await notifyRole(
    "operations_admin",
    title,
    message,
    "field_visit",
    visitId,
    client
  );

  await notifyRole(
    "super_admin",
    title,
    message,
    "field_visit",
    visitId,
    client
  );
}


// ==========================================
// ADMIN: SCHEDULE A FIELD VISIT
// ==========================================

async function scheduleVisit(req, res, next) {
  const pool = getPool();
  let client;
  let transactionStarted = false;

  try {
    const {
      customerId,
      applicationId,
      agentId,
      visitDate,
      visitType,
      visitAddress,
    } = req.body;

    if (!customerId || !agentId || !visitDate || !visitAddress?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Customer, agent, visit date and address are required.",
      });
    }

    const parsedDate = new Date(visitDate);

    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid field visit date.",
      });
    }

    client = await pool.connect();

    await client.query("BEGIN");
    transactionStarted = true;

    const assignment = await client.query(
      `
      SELECT cp.user_id
      FROM customer_profiles cp
      JOIN agent_district_assignments ada
        ON ada.district_id = cp.district_id
      JOIN users u
        ON u.id = ada.agent_id
      JOIN agent_profiles ap
        ON ap.user_id = u.id
      WHERE cp.user_id = $1
        AND ada.agent_id = $2
        AND u.role = 'agent'
        AND u.status = 'active'
        AND ap.status = 'active'
      `,
      [customerId, agentId]
    );

    if (!assignment.rows.length) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(400).json({
        success: false,
        message: "The selected agent is not assigned to the customer's district.",
      });
    }

    if (applicationId) {
      const application = await client.query(
        `
        SELECT id, customer_id
        FROM loan_applications
        WHERE id = $1
          AND customer_id = $2
        `,
        [applicationId, customerId]
      );

      if (!application.rows.length) {
        await client.query("ROLLBACK");
        transactionStarted = false;

        return res.status(400).json({
          success: false,
          message: "The application does not belong to this customer.",
        });
      }
    }

    const result = await client.query(
      `
      INSERT INTO field_visits (
        application_id,
        customer_id,
        agent_id,
        visit_date,
        location,
        visit_address,
        visit_type,
        status,
        scheduled_by
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, 'scheduled', $8)
      RETURNING *
      `,
      [
        applicationId || null,
        customerId,
        agentId,
        parsedDate,
        visitAddress.trim(),
        visitAddress.trim(),
        visitType || "business_inspection",
        req.user.id,
      ]
    );

    const visit = result.rows[0];

    await createNotification(
      customerId,
      "Field visit scheduled",
      `A field visit has been scheduled for ${parsedDate.toLocaleString()}.`,
      "field_visit",
      visit.id,
      client
    );

    await createNotification(
      agentId,
      "New field visit assigned",
      `You have been assigned a field visit at ${visitAddress.trim()}.`,
      "field_visit",
      visit.id,
      client
    );

    await notifyFieldVisitAdministrators(
      client,
      "Field visit scheduled",
      "A new customer field visit has been scheduled.",
      visit.id
    );

    await createAuditLog(client, {
      userId: req.user.id,
      action: "field_visit_scheduled",
      entityType: "field_visit",
      entityId: visit.id,
      description: "Administrator scheduled a customer field visit.",
      newValues: {
        customerId,
        agentId,
        applicationId: applicationId || null,
        visitDate: parsedDate.toISOString(),
        visitType: visitType || "business_inspection",
        visitAddress: visitAddress.trim(),
        status: "scheduled",
      },
      ipAddress: getIpAddress(req),
    });

    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(201).json({
      success: true,
      message: "Field visit scheduled successfully.",
      visit,
    });

  } catch (error) {
    if (client && transactionStarted) {
      await client.query("ROLLBACK").catch(() => {});
    }

    next(error);

  } finally {
    if (client) client.release();
  }
}


// ==========================================
// AGENT: VIEW OWN VISITS
// ==========================================

async function getMyVisits(req, res, next) {
  try {
    const result = await query(
      `
      SELECT
        fv.*,
        u.full_name AS customer_name,
        u.phone AS customer_phone,
        cp.address AS customer_address,
        d.name AS district_name
      FROM field_visits fv
      JOIN users u
        ON u.id = fv.customer_id
      JOIN customer_profiles cp
        ON cp.user_id = fv.customer_id
      JOIN districts d
        ON d.id = cp.district_id
      JOIN agent_district_assignments ada
        ON ada.agent_id = fv.agent_id
       AND ada.district_id = cp.district_id
      WHERE fv.agent_id = $1
      ORDER BY fv.visit_date ASC
      `,
      [req.user.id]
    );

    return res.json({
      success: true,
      visits: result.rows,
    });

  } catch (error) {
    next(error);
  }
}


// ==========================================
// AGENT: RECORD VISIT FINDINGS
// ==========================================

async function completeVisit(req, res, next) {
  const pool = getPool();
  let client;
  let transactionStarted = false;

  try {
    const { id } = req.params;
    const { findings, location, visitNotes } = req.body;
    const agentId = req.user.id;

    if (!findings || !findings.trim()) {
      return res.status(400).json({
        success: false,
        message: "Visit findings are required.",
      });
    }

    client = await pool.connect();

    await client.query("BEGIN");
    transactionStarted = true;

    const previousResult = await client.query(
      `
      SELECT fv.*
      FROM field_visits fv
      JOIN customer_profiles cp
        ON cp.user_id = fv.customer_id
      JOIN agent_district_assignments ada
        ON ada.district_id = cp.district_id
       AND ada.agent_id = $2
      WHERE fv.id = $1
        AND fv.agent_id = $2
        AND fv.status = 'scheduled'
      FOR UPDATE OF fv
      `,
      [id, agentId]
    );

    if (!previousResult.rows.length) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        success: false,
        message: "Visit not found, not assigned to you, or already completed.",
      });
    }

    const previousVisit = previousResult.rows[0];

    const result = await client.query(
      `
      UPDATE field_visits
      SET
        findings = $1,
        location = COALESCE($2, location),
        visit_notes = $3,
        status = 'completed',
        completed_at = NOW(),
        updated_at = NOW()
      WHERE id = $4
      RETURNING *
      `,
      [
        findings.trim(),
        location?.trim() || null,
        visitNotes?.trim() || null,
        id,
      ]
    );

    const visit = result.rows[0];

    await createNotification(
      visit.customer_id,
      "Field visit completed",
      "Your scheduled field visit has been completed. Your application will proceed through the relevant review process.",
      "field_visit",
      visit.id,
      client
    );

    await notifyFieldVisitAdministrators(
      client,
      "Field visit completed",
      "An assigned agent has completed a customer field visit. Findings are available for administrative review.",
      visit.id
    );

    await createAuditLog(client, {
      userId: agentId,
      action: "field_visit_completed",
      entityType: "field_visit",
      entityId: visit.id,
      description: "Agent completed a scheduled field visit and submitted findings.",
      oldValues: {
        status: previousVisit.status,
      },
      newValues: {
        status: "completed",
        findings: findings.trim(),
        location: location?.trim() || previousVisit.location,
        visitNotes: visitNotes?.trim() || null,
      },
      ipAddress: getIpAddress(req),
    });

    await client.query("COMMIT");
    transactionStarted = false;

    return res.json({
      success: true,
      message: "Field visit completed successfully.",
      visit,
    });

  } catch (error) {
    if (client && transactionStarted) {
      await client.query("ROLLBACK").catch(() => {});
    }

    next(error);

  } finally {
    if (client) client.release();
  }
}


// ==========================================
// ADMIN: VIEW ALL FIELD VISITS
// ==========================================

async function getAllVisits(req, res, next) {
  try {
    const result = await query(
      `
      SELECT
        fv.*,
        customer.full_name AS customer_name,
        agent.full_name AS agent_name,
        d.name AS district_name
      FROM field_visits fv
      JOIN users customer
        ON customer.id = fv.customer_id
      JOIN users agent
        ON agent.id = fv.agent_id
      LEFT JOIN customer_profiles cp
        ON cp.user_id = fv.customer_id
      LEFT JOIN districts d
        ON d.id = cp.district_id
      ORDER BY fv.visit_date DESC
      `
    );

    return res.json({
      success: true,
      visits: result.rows,
    });

  } catch (error) {
    next(error);
  }
}


// ==========================================
// EXPORTS
// ==========================================

module.exports = {
  scheduleVisit,
  getMyVisits,
  completeVisit,
  getAllVisits,
};

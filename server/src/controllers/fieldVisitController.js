const { query, getPool } = require("../config/db");

// ADMIN: SCHEDULE A FIELD VISIT
async function scheduleVisit(req, res, next) {
  try {
    const {
      customerId,
      applicationId,
      agentId,
      visitDate,
      visitType,
      visitAddress,
    } = req.body;

    if (!customerId || !agentId || !visitDate || !visitAddress) {
      return res.status(400).json({
        success: false,
        message: "Customer, agent, visit date and address are required.",
      });
    }

    const assignment = await query(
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
      return res.status(400).json({
        success: false,
        message: "The selected agent is not assigned to the customer's district.",
      });
    }

    if (applicationId) {
      const application = await query(
        `
        SELECT id, customer_id
        FROM loan_applications
        WHERE id = $1
          AND customer_id = $2
        `,
        [applicationId, customerId]
      );

      if (!application.rows.length) {
        return res.status(400).json({
          success: false,
          message: "The application does not belong to this customer.",
        });
      }
    }

    const result = await query(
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
        visitDate,
        visitAddress,
        visitAddress,
        visitType || "business_inspection",
        req.user.id,
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Field visit scheduled successfully.",
      visit: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
}


// AGENT: VIEW OWN VISITS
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


// AGENT: RECORD VISIT FINDINGS
async function completeVisit(req, res, next) {
  try {
    const { id } = req.params;
    const { findings, location, visitNotes } = req.body;

    if (!findings || !findings.trim()) {
      return res.status(400).json({
        success: false,
        message: "Visit findings are required.",
      });
    }

    const result = await query(
      `
      UPDATE field_visits fv
      SET
        findings = $1,
        location = COALESCE($2, fv.location),
        visit_notes = $3,
        status = 'completed',
        completed_at = NOW(),
        updated_at = NOW()
      FROM customer_profiles cp,
           agent_district_assignments ada
      WHERE fv.id = $4
        AND fv.agent_id = $5
        AND fv.customer_id = cp.user_id
        AND cp.district_id = ada.district_id
        AND ada.agent_id = $5
        AND fv.status = 'scheduled'
      RETURNING fv.*
      `,
      [
        findings.trim(),
        location?.trim() || null,
        visitNotes?.trim() || null,
        id,
        req.user.id,
      ]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Visit not found, not assigned to you, or already completed.",
      });
    }

    return res.json({
      success: true,
      message: "Field visit completed successfully.",
      visit: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
}


// ADMIN: VIEW ALL FIELD VISITS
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

module.exports = {
  scheduleVisit,
  getMyVisits,
  completeVisit,
  getAllVisits,
};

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

async function notifyVerificationAdministrators(
  client,
  title,
  message,
  verificationId
) {
  await notifyRole(
    "operations_admin",
    title,
    message,
    "verification",
    verificationId,
    client
  );

  await notifyRole(
    "super_admin",
    title,
    message,
    "verification",
    verificationId,
    client
  );
}


// ==========================================
// CUSTOMER: SUBMIT VERIFICATION
// ==========================================

async function submitVerification(req, res, next) {
  const pool = getPool();
  let client;
  let transactionStarted = false;

  try {
    const customerId = req.user.id;

    client = await pool.connect();

    await client.query("BEGIN");
    transactionStarted = true;

    const profileResult = await client.query(
      `
      SELECT
        user_id,
        district_id,
        verification_status
      FROM customer_profiles
      WHERE user_id = $1
      FOR UPDATE
      `,
      [customerId]
    );

    if (!profileResult.rows.length) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        success: false,
        message: "Customer profile not found.",
      });
    }

    const profile = profileResult.rows[0];

    if (!profile.district_id) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(400).json({
        success: false,
        message: "Please select your district before submitting verification.",
      });
    }

    if (profile.verification_status === "verified") {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(400).json({
        success: false,
        message: "Your account has already been verified.",
      });
    }

    const existing = await client.query(
      `
      SELECT id
      FROM verifications
      WHERE customer_id = $1
        AND status IN ('pending', 'requires_attention')
      LIMIT 1
      `,
      [customerId]
    );

    if (existing.rows.length) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(409).json({
        success: false,
        message: "You already have an active verification request.",
      });
    }

    const agentResult = await client.query(
      `
      SELECT u.id
      FROM agent_district_assignments ada
      JOIN users u
        ON u.id = ada.agent_id
      JOIN agent_profiles ap
        ON ap.user_id = u.id
      WHERE ada.district_id = $1
        AND u.role = 'agent'
        AND u.status = 'active'
        AND ap.status = 'active'
      ORDER BY ap.agent_code ASC
      LIMIT 1
      `,
      [profile.district_id]
    );

    const assignedAgentId = agentResult.rows[0]?.id || null;

    const result = await client.query(
      `
      INSERT INTO verifications (
        customer_id,
        assigned_agent_id,
        status,
        submitted_at
      )
      VALUES ($1, $2, 'pending', NOW())
      RETURNING *
      `,
      [customerId, assignedAgentId]
    );

    const verification = result.rows[0];

    await client.query(
      `
      UPDATE customer_profiles
      SET
        verification_status = 'pending',
        updated_at = NOW()
      WHERE user_id = $1
      `,
      [customerId]
    );

    await createNotification(
      customerId,
      "Verification submitted",
      "Your verification request has been submitted successfully and is awaiting review.",
      "verification",
      verification.id,
      client
    );

    await notifyVerificationAdministrators(
      client,
      "New verification request",
      "A customer has submitted a new verification request requiring review.",
      verification.id
    );

    if (assignedAgentId) {
      await createNotification(
        assignedAgentId,
        "New verification assigned",
        "A customer verification request in your assigned district is ready for review.",
        "verification",
        verification.id,
        client
      );
    }

    await createAuditLog(client, {
      userId: customerId,
      action: "verification_submitted",
      entityType: "verification",
      entityId: verification.id,
      description: "Customer submitted a verification request.",
      newValues: {
        status: "pending",
        districtId: profile.district_id,
        assignedAgentId,
      },
      ipAddress: getIpAddress(req),
    });

    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(201).json({
      success: true,
      message: assignedAgentId
        ? "Verification submitted and assigned for review."
        : "Verification submitted. An agent still needs to be assigned.",
      verification,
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
// CUSTOMER: VIEW OWN VERIFICATION
// ==========================================

async function getMyVerification(req, res, next) {
  try {
    const result = await query(
      `
      SELECT
        v.*,
        u.full_name AS assigned_agent_name
      FROM verifications v
      LEFT JOIN users u
        ON u.id = v.assigned_agent_id
      WHERE v.customer_id = $1
      ORDER BY v.created_at DESC
      `,
      [req.user.id]
    );

    return res.json({
      success: true,
      verifications: result.rows,
    });

  } catch (error) {
    next(error);
  }
}


// ==========================================
// AGENT: VIEW ASSIGNED VERIFICATIONS
// ==========================================

async function getAssignedVerifications(req, res, next) {
  try {
    const result = await query(
      `
      SELECT
        v.id,
        v.customer_id,
        v.status,
        v.submitted_at,
        v.created_at,
        u.full_name,
        u.email,
        u.phone,
        cp.address,
        cp.occupation,
        d.name AS district_name
      FROM verifications v
      JOIN users u
        ON u.id = v.customer_id
      JOIN customer_profiles cp
        ON cp.user_id = v.customer_id
      JOIN districts d
        ON d.id = cp.district_id
      JOIN agent_district_assignments ada
        ON ada.district_id = cp.district_id
       AND ada.agent_id = $1
      WHERE v.assigned_agent_id = $1
        AND v.status IN ('pending', 'requires_attention')
      ORDER BY v.submitted_at ASC
      `,
      [req.user.id]
    );

    return res.json({
      success: true,
      verifications: result.rows,
    });

  } catch (error) {
    next(error);
  }
}


// ==========================================
// AGENT: SUBMIT OBSERVATIONS
// ==========================================

async function submitAgentReview(req, res, next) {
  const pool = getPool();
  let client;
  let transactionStarted = false;

  try {
    const { id } = req.params;
    const { observations, recommendation } = req.body;
    const agentId = req.user.id;

    const allowedRecommendations = [
      "recommend_verification",
      "requires_attention",
      "recommend_rejection",
    ];

    if (!observations || !observations.trim()) {
      return res.status(400).json({
        success: false,
        message: "Agent observations are required.",
      });
    }

    if (!allowedRecommendations.includes(recommendation)) {
      return res.status(400).json({
        success: false,
        message: "Invalid agent recommendation.",
      });
    }

    client = await pool.connect();

    await client.query("BEGIN");
    transactionStarted = true;

    const previousResult = await client.query(
      `
      SELECT v.*
      FROM verifications v
      JOIN customer_profiles cp
        ON cp.user_id = v.customer_id
      JOIN agent_district_assignments ada
        ON ada.district_id = cp.district_id
       AND ada.agent_id = $2
      WHERE v.id = $1
        AND v.assigned_agent_id = $2
        AND v.status IN ('pending', 'requires_attention')
      FOR UPDATE OF v
      `,
      [id, agentId]
    );

    if (!previousResult.rows.length) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        success: false,
        message: "Verification not found or not assigned to you.",
      });
    }

    const previousVerification = previousResult.rows[0];

    const result = await client.query(
      `
      UPDATE verifications
      SET
        agent_observations = $1,
        agent_recommendation = $2,
        status = 'pending',
        updated_at = NOW()
      WHERE id = $3
      RETURNING *
      `,
      [
        observations.trim(),
        recommendation,
        id,
      ]
    );

    const verification = result.rows[0];

    await createNotification(
      verification.customer_id,
      "Verification review updated",
      "Your verification has been reviewed by a field agent and is awaiting an administrative decision.",
      "verification",
      verification.id,
      client
    );

    await notifyVerificationAdministrators(
      client,
      "Agent verification review completed",
      "A field agent has submitted observations and a recommendation for a customer verification request.",
      verification.id
    );

    await createAuditLog(client, {
      userId: agentId,
      action: "verification_agent_review_submitted",
      entityType: "verification",
      entityId: verification.id,
      description: "Agent submitted verification observations and recommendation.",
      oldValues: {
        status: previousVerification.status,
        agentRecommendation: previousVerification.agent_recommendation,
      },
      newValues: {
        status: verification.status,
        agentRecommendation: recommendation,
        observations: observations.trim(),
      },
      ipAddress: getIpAddress(req),
    });

    await client.query("COMMIT");
    transactionStarted = false;

    return res.json({
      success: true,
      message: "Agent review submitted for administrative decision.",
      verification,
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
// OPERATIONS ADMIN: VIEW ALL VERIFICATIONS
// ==========================================

async function getAllVerifications(req, res, next) {
  try {
    const result = await query(
      `
      SELECT
        v.*,
        customer.full_name AS customer_name,
        customer.email AS customer_email,
        customer.phone AS customer_phone,
        agent.full_name AS agent_name,
        d.name AS district_name
      FROM verifications v
      JOIN users customer
        ON customer.id = v.customer_id
      LEFT JOIN users agent
        ON agent.id = v.assigned_agent_id
      LEFT JOIN customer_profiles cp
        ON cp.user_id = v.customer_id
      LEFT JOIN districts d
        ON d.id = cp.district_id
      ORDER BY v.created_at DESC
      `
    );

    return res.json({
      success: true,
      verifications: result.rows,
    });

  } catch (error) {
    next(error);
  }
}


// ==========================================
// OPERATIONS ADMIN: FINAL VERIFICATION DECISION
// ==========================================

async function decideVerification(req, res, next) {
  const pool = getPool();
  let client;
  let transactionStarted = false;

  try {
    const { id } = req.params;
    const { decision, notes } = req.body;

    const allowedDecisions = [
      "verified",
      "requires_attention",
      "rejected",
    ];

    if (!allowedDecisions.includes(decision)) {
      return res.status(400).json({
        success: false,
        message: "Invalid verification decision.",
      });
    }

    client = await pool.connect();

    await client.query("BEGIN");
    transactionStarted = true;

    const previousResult = await client.query(
      `
      SELECT
        v.*,
        cp.verification_status
      FROM verifications v
      JOIN customer_profiles cp
        ON cp.user_id = v.customer_id
      WHERE v.id = $1
        AND v.status IN ('pending', 'requires_attention')
      FOR UPDATE OF v, cp
      `,
      [id]
    );

    if (!previousResult.rows.length) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        success: false,
        message: "Verification not found or already decided.",
      });
    }

    const previousVerification = previousResult.rows[0];

    const result = await client.query(
      `
      UPDATE verifications
      SET
        status = $1,
        reviewed_by = $2,
        admin_decision_notes = $3,
        reviewed_at = NOW(),
        updated_at = NOW()
      WHERE id = $4
      RETURNING *
      `,
      [
        decision,
        req.user.id,
        notes?.trim() || null,
        id,
      ]
    );

    const verification = result.rows[0];

    await client.query(
      `
      UPDATE customer_profiles
      SET
        verification_status = $1,
        updated_at = NOW()
      WHERE user_id = $2
      `,
      [decision, verification.customer_id]
    );

    const decisionMessages = {
      verified: {
        title: "Account verification successful",
        message: "Your account has been successfully verified. You can now access services that require customer verification.",
      },

      requires_attention: {
        title: "Verification requires attention",
        message: notes?.trim()
          ? `Your verification requires further attention: ${notes.trim()}`
          : "Your verification requires additional attention. Please check your account for further instructions.",
      },

      rejected: {
        title: "Verification unsuccessful",
        message: notes?.trim()
          ? `Your verification request was rejected: ${notes.trim()}`
          : "Your verification request was rejected. Please contact support for further information.",
      },
    };

    const notification = decisionMessages[decision];

    await createNotification(
      verification.customer_id,
      notification.title,
      notification.message,
      "verification",
      verification.id,
      client
    );

    if (verification.assigned_agent_id) {
      await createNotification(
        verification.assigned_agent_id,
        `Verification ${decision.replace(/_/g, " ")}`,
        `The verification request you reviewed has received an administrative decision: ${decision.replace(/_/g, " ")}.`,
        "verification",
        verification.id,
        client
      );
    }

    await createAuditLog(client, {
      userId: req.user.id,
      action: `verification_${decision}`,
      entityType: "verification",
      entityId: verification.id,
      description: `Administrator made the final verification decision: ${decision}.`,
      oldValues: {
        verificationStatus: previousVerification.status,
        customerVerificationStatus: previousVerification.verification_status,
      },
      newValues: {
        verificationStatus: decision,
        customerVerificationStatus: decision,
        adminNotes: notes?.trim() || null,
      },
      ipAddress: getIpAddress(req),
    });

    await client.query("COMMIT");
    transactionStarted = false;

    return res.json({
      success: true,
      message: `Customer verification ${decision}.`,
      verification,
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
// EXPORTS
// ==========================================

module.exports = {
  submitVerification,
  getMyVerification,
  getAssignedVerifications,
  submitAgentReview,
  getAllVerifications,
  decideVerification,
};

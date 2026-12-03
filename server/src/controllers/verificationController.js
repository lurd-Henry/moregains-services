const { query, getPool } = require("../config/db");

// CUSTOMER: SUBMIT VERIFICATION
async function submitVerification(req, res, next) {
  try {
    const customerId = req.user.id;

    const profileResult = await query(
      `
      SELECT
        user_id,
        district_id,
        verification_status
      FROM customer_profiles
      WHERE user_id = $1
      `,
      [customerId]
    );

    if (!profileResult.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Customer profile not found.",
      });
    }

    const profile = profileResult.rows[0];

    if (!profile.district_id) {
      return res.status(400).json({
        success: false,
        message: "Please select your district before submitting verification.",
      });
    }

    if (profile.verification_status === "verified") {
      return res.status(400).json({
        success: false,
        message: "Your account has already been verified.",
      });
    }

    const existing = await query(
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
      return res.status(409).json({
        success: false,
        message: "You already have an active verification request.",
      });
    }

    // Find an active agent assigned to the customer's district.
    const agentResult = await query(
      `
      SELECT u.id
      FROM agent_district_assignments ada
      JOIN users u ON u.id = ada.agent_id
      JOIN agent_profiles ap ON ap.user_id = u.id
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

    const result = await query(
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

    await query(
      `
      UPDATE customer_profiles
      SET verification_status = 'pending',
          updated_at = NOW()
      WHERE user_id = $1
      `,
      [customerId]
    );

    return res.status(201).json({
      success: true,
      message: assignedAgentId
        ? "Verification submitted and assigned for review."
        : "Verification submitted. An agent still needs to be assigned.",
      verification: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
}


// CUSTOMER: VIEW OWN VERIFICATION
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


// AGENT: VIEW ASSIGNED VERIFICATIONS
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


// AGENT: SUBMIT OBSERVATIONS
async function submitAgentReview(req, res, next) {
  try {
    const { id } = req.params;
    const { observations, recommendation } = req.body;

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

    const result = await query(
      `
      UPDATE verifications v
      SET
        agent_observations = $1,
        agent_recommendation = $2,
        status = 'pending',
        updated_at = NOW()
      FROM customer_profiles cp,
           agent_district_assignments ada
      WHERE v.id = $3
        AND v.assigned_agent_id = $4
        AND v.customer_id = cp.user_id
        AND cp.district_id = ada.district_id
        AND ada.agent_id = $4
        AND v.status IN ('pending', 'requires_attention')
      RETURNING v.*
      `,
      [
        observations.trim(),
        recommendation,
        id,
        req.user.id,
      ]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Verification not found or not assigned to you.",
      });
    }

    return res.json({
      success: true,
      message: "Agent review submitted for administrative decision.",
      verification: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
}


// OPERATIONS ADMIN: VIEW ALL VERIFICATIONS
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


// OPERATIONS ADMIN: FINAL VERIFICATION DECISION
async function decideVerification(req, res, next) {
  const client = await getPool().connect();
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

    await client.query("BEGIN");
    transactionStarted = true;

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
        AND status IN ('pending', 'requires_attention')
      RETURNING *
      `,
      [
        decision,
        req.user.id,
        notes?.trim() || null,
        id,
      ]
    );

    if (!result.rows.length) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        success: false,
        message: "Verification not found or already decided.",
      });
    }

    await client.query(
      `
      UPDATE customer_profiles
      SET
        verification_status = $1,
        updated_at = NOW()
      WHERE user_id = $2
      `,
      [decision, result.rows[0].customer_id]
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return res.json({
      success: true,
      message: `Customer verification ${decision}.`,
      verification: result.rows[0],
    });
  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Verification rollback failed:", rollbackError.message);
      }
    }

    next(error);
  } finally {
    client.release();
  }
}


module.exports = {
  submitVerification,
  getMyVerification,
  getAssignedVerifications,
  submitAgentReview,
  getAllVerifications,
  decideVerification,
};

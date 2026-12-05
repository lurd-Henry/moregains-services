const crypto = require("crypto");
const { query, getPool } = require("../config/db");


// Generate a unique application reference.
function generateApplicationNumber() {
  const year = new Date().getFullYear();
  const random = crypto.randomBytes(4).toString("hex").toUpperCase();

  return `MG-${year}-${random}`;
}


// CUSTOMER: SUBMIT LOAN APPLICATION
async function submitApplication(req, res, next) {
  try {
    const customerId = req.user.id;

    const {
      requestedAmount,
      requestedDuration,
      purpose,
    } = req.body;

    const amount = Number(requestedAmount);
    const duration = Number(requestedDuration);

    if (
      !Number.isFinite(amount) ||
      !Number.isInteger(duration) ||
      amount <= 0 ||
      duration <= 0 ||
      !purpose?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid loan amount, duration and purpose.",
      });
    }

    // Check customer verification and district.
    const profileResult = await query(
      `
      SELECT
        verification_status,
        district_id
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

    if (profile.verification_status !== "verified") {
      return res.status(403).json({
        success: false,
        message: "Your account must be verified before applying for a loan.",
      });
    }

    if (!profile.district_id) {
      return res.status(400).json({
        success: false,
        message: "Please complete your district information.",
      });
    }

    // Confirm the district is active.
    const districtResult = await query(
      `
      SELECT id
      FROM districts
      WHERE id = $1
        AND status = 'active'
      `,
      [profile.district_id]
    );

    if (!districtResult.rows.length) {
      return res.status(400).json({
        success: false,
        message: "Your selected district is not currently active.",
      });
    }

    // Find an active agent assigned to this district.
    const agentResult = await query(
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

    const applicationNumber = generateApplicationNumber();

    const result = await query(
      `
      INSERT INTO loan_applications (
        application_number,
        customer_id,
        district_id,
        assigned_agent_id,
        requested_amount,
        requested_duration,
        purpose,
        status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, 'submitted')
      RETURNING *
      `,
      [
        applicationNumber,
        customerId,
        profile.district_id,
        assignedAgentId,
        amount,
        duration,
        purpose.trim(),
      ]
    );

    return res.status(201).json({
      success: true,
      message: assignedAgentId
        ? "Loan application submitted successfully."
        : "Application submitted. An agent still needs to be assigned.",
      application: result.rows[0],
    });

  } catch (error) {
    next(error);
  }
}


// CUSTOMER: VIEW OWN APPLICATIONS
async function getMyApplications(req, res, next) {
  try {
    const result = await query(
      `
      SELECT
        la.*,
        d.name AS district_name,
        u.full_name AS assigned_agent_name
      FROM loan_applications la
      LEFT JOIN districts d
        ON d.id = la.district_id
      LEFT JOIN users u
        ON u.id = la.assigned_agent_id
      WHERE la.customer_id = $1
      ORDER BY la.created_at DESC
      `,
      [req.user.id]
    );

    res.json({
      success: true,
      applications: result.rows,
    });

  } catch (error) {
    next(error);
  }
}


// CUSTOMER: VIEW ONE OF THEIR APPLICATIONS
async function getMyApplicationDetails(req, res, next) {
  try {
    const { id } = req.params;

    const result = await query(
      `
      SELECT
        la.*,
        d.name AS district_name,
        u.full_name AS assigned_agent_name
      FROM loan_applications la
      LEFT JOIN districts d
        ON d.id = la.district_id
      LEFT JOIN users u
        ON u.id = la.assigned_agent_id
      WHERE la.id = $1
        AND la.customer_id = $2
      `,
      [id, req.user.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Loan application not found.",
      });
    }

    res.json({
      success: true,
      application: result.rows[0],
    });

  } catch (error) {
    next(error);
  }
}


// AGENT: VIEW ASSIGNED APPLICATIONS
async function getAssignedApplications(req, res, next) {
  try {
    const result = await query(
      `
      SELECT
        la.*,
        u.full_name AS customer_name,
        u.email AS customer_email,
        u.phone AS customer_phone,
        d.name AS district_name
      FROM loan_applications la
      JOIN users u
        ON u.id = la.customer_id
      JOIN districts d
        ON d.id = la.district_id
      JOIN agent_district_assignments ada
        ON ada.agent_id = la.assigned_agent_id
       AND ada.district_id = la.district_id
      WHERE la.assigned_agent_id = $1
        AND la.status IN (
          'submitted',
          'under_review',
          'additional_information',
          'reverification_required'
        )
      ORDER BY la.created_at ASC
      `,
      [req.user.id]
    );

    res.json({
      success: true,
      applications: result.rows,
    });

  } catch (error) {
    next(error);
  }
}


// AGENT: SUBMIT APPLICATION RECOMMENDATION
async function submitAgentRecommendation(req, res, next) {
  try {
    const { id } = req.params;
    const { notes } = req.body;

    if (!notes?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Assessment notes are required.",
      });
    }

    const result = await query(
      `
      UPDATE loan_applications la
      SET
        status = 'under_review',
        updated_at = NOW()
      FROM agent_district_assignments ada
      WHERE la.id = $1
        AND la.assigned_agent_id = $2
        AND la.district_id = ada.district_id
        AND ada.agent_id = $2
        AND la.status IN ('submitted', 'under_review')
        AND EXISTS (
          SELECT 1
          FROM credit_assessments ca
          WHERE ca.application_id = la.id
            AND ca.agent_id = $2
        )
      RETURNING la.*
      `,
      [id, req.user.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Application not found, not assigned to you, or assessment missing.",
      });
    }

    // Store the agent's recommendation in the assessment record.
    await query(
      `
      UPDATE credit_assessments
      SET recommendation_notes = $1,
          notes = $1
      WHERE application_id = $2
        AND agent_id = $3
      `,
      [notes.trim(), id, req.user.id]
    );

    res.json({
      success: true,
      message: "Agent recommendation submitted for administrative review.",
      application: result.rows[0],
    });

  } catch (error) {
    next(error);
  }
}


// ADMIN: VIEW ALL APPLICATIONS
async function getAllApplications(req, res, next) {
  try {
    const result = await query(
      `
      SELECT
        la.*,
        customer.full_name AS customer_name,
        customer.email AS customer_email,
        customer.phone AS customer_phone,
        agent.full_name AS assigned_agent_name,
        d.name AS district_name
      FROM loan_applications la
      JOIN users customer
        ON customer.id = la.customer_id
      LEFT JOIN users agent
        ON agent.id = la.assigned_agent_id
      LEFT JOIN districts d
        ON d.id = la.district_id
      ORDER BY la.created_at DESC
      `
    );

    res.json({
      success: true,
      applications: result.rows,
    });

  } catch (error) {
    next(error);
  }
}


// ADMIN: MAKE FINAL LOAN DECISION
async function decideApplication(req, res, next) {
  const pool = getPool();
  let client;

  try {
    const { id } = req.params;

    const {
      decision,
      approvedAmount,
      approvedDuration,
      notes,
      additionalInformation,
    } = req.body;

    const allowedDecisions = [
      "approved",
      "rejected",
      "additional_information",
      "reverification_required",
    ];

    if (!allowedDecisions.includes(decision)) {
      return res.status(400).json({
        success: false,
        message: "Invalid administrative decision.",
      });
    }

    let finalAmount = null;
    let finalDuration = null;

    if (decision === "approved") {
      finalAmount = Number(approvedAmount);
      finalDuration = Number(approvedDuration);

      if (
        !Number.isFinite(finalAmount) ||
        !Number.isInteger(finalDuration) ||
        finalAmount <= 0 ||
        finalDuration <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "A valid approved amount and duration are required.",
        });
      }
    }

    if (
      decision === "additional_information" &&
      !additionalInformation?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Specify the additional information required.",
      });
    }

    client = await pool.connect();

    await client.query("BEGIN");

    const applicationResult = await client.query(
      `
      SELECT
        la.*,
        cp.verification_status
      FROM loan_applications la
      JOIN customer_profiles cp
        ON cp.user_id = la.customer_id
      WHERE la.id = $1
      FOR UPDATE
      `,
      [id]
    );

    if (!applicationResult.rows.length) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Loan application not found.",
      });
    }

    const application = applicationResult.rows[0];

    const allowedStatuses = [
      "submitted",
      "under_review",
      "additional_information",
      "reverification_required",
    ];

    if (!allowedStatuses.includes(application.status)) {
      await client.query("ROLLBACK");

      return res.status(409).json({
        success: false,
        message: "This application has already received a final decision.",
      });
    }

    // Recheck verification before approving.
    if (
      decision === "approved" &&
      application.verification_status !== "verified"
    ) {
      await client.query("ROLLBACK");

      return res.status(403).json({
        success: false,
        message: "Customer verification is required before loan approval.",
      });
    }

    if (
      decision === "approved" &&
      (
        finalAmount > Number(application.requested_amount) ||
        finalDuration > Number(application.requested_duration)
      )
    ) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: "Approved amount or duration cannot exceed the customer's request.",
      });
    }

    const result = await client.query(
      `
      UPDATE loan_applications
      SET
        status = $1,
        approved_amount = $2,
        approved_duration = $3,
        reviewed_by = $4,
        reviewed_at = NOW(),
        admin_decision_notes = $5,
        additional_information_requested = $6,
        updated_at = NOW()
      WHERE id = $7
      RETURNING *
      `,
      [
        decision,
        finalAmount,
        finalDuration,
        req.user.id,
        notes?.trim() || null,
        decision === "additional_information"
          ? additionalInformation.trim()
          : null,
        id,
      ]
    );

    await client.query("COMMIT");

    res.json({
      success: true,
      message: `Loan application ${decision.replace(/_/g, " ")}.`,
      application: result.rows[0],
    });

  } catch (error) {
    if (client) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Application rollback failed:", rollbackError.message);
      }
    }

    next(error);

  } finally {
    if (client) client.release();
  }
}


module.exports = {
  submitApplication,
  getMyApplications,
  getMyApplicationDetails,
  getAssignedApplications,
  submitAgentRecommendation,
  getAllApplications,
  decideApplication,
};

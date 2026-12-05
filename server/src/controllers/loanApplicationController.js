const crypto = require("crypto");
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

function generateApplicationNumber() {
  const year = new Date().getFullYear();
  const random = crypto.randomBytes(4).toString("hex").toUpperCase();

  return `MG-${year}-${random}`;
}

function getIpAddress(req) {
  return req.ip || req.socket?.remoteAddress || null;
}

async function notifyApplicationAdministrators(
  client,
  title,
  message,
  applicationId
) {
  await notifyRole(
    "operations_admin",
    title,
    message,
    "loan_application",
    applicationId,
    client
  );

  await notifyRole(
    "super_admin",
    title,
    message,
    "loan_application",
    applicationId,
    client
  );
}

async function notifyAssignedAgent(
  client,
  agentId,
  title,
  message,
  applicationId
) {
  if (!agentId) return;

  await createNotification(
    agentId,
    title,
    message,
    "loan_application",
    applicationId,
    client
  );
}


// ==========================================
// CUSTOMER: SUBMIT LOAN APPLICATION
// ==========================================

async function submitApplication(req, res, next) {
  const pool = getPool();
  let client;
  let transactionStarted = false;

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

    client = await pool.connect();

    await client.query("BEGIN");
    transactionStarted = true;

    const profileResult = await client.query(
      `
      SELECT
        verification_status,
        district_id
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

    if (profile.verification_status !== "verified") {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(403).json({
        success: false,
        message: "Your account must be verified before applying for a loan.",
      });
    }

    if (!profile.district_id) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(400).json({
        success: false,
        message: "Please complete your district information.",
      });
    }

    const districtResult = await client.query(
      `
      SELECT id
      FROM districts
      WHERE id = $1
        AND status = 'active'
      `,
      [profile.district_id]
    );

    if (!districtResult.rows.length) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(400).json({
        success: false,
        message: "Your selected district is not currently active.",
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

    const applicationNumber = generateApplicationNumber();

    const result = await client.query(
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

    const application = result.rows[0];

    await createNotification(
      customerId,
      "Loan application received",
      `Your loan application ${applicationNumber} has been submitted successfully and is awaiting review.`,
      "loan_application",
      application.id,
      client
    );

    await notifyApplicationAdministrators(
      client,
      "New loan application",
      `A new loan application (${applicationNumber}) has been submitted and requires administrative attention.`,
      application.id
    );

    if (assignedAgentId) {
      await notifyAssignedAgent(
        client,
        assignedAgentId,
        "New application assigned",
        `Loan application ${applicationNumber} has been assigned to you for field review.`,
        application.id
      );
    }

    await createAuditLog(client, {
      userId: customerId,
      action: "loan_application_submitted",
      entityType: "loan_application",
      entityId: application.id,
      description: `Customer submitted loan application ${applicationNumber}.`,
      newValues: {
        applicationNumber,
        requestedAmount: amount,
        requestedDuration: duration,
        districtId: profile.district_id,
        assignedAgentId,
        status: "submitted",
      },
      ipAddress: getIpAddress(req),
    });

    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(201).json({
      success: true,
      message: assignedAgentId
        ? "Loan application submitted successfully."
        : "Application submitted. An agent still needs to be assigned.",
      application,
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
// CUSTOMER: VIEW OWN APPLICATIONS
// ==========================================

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


// ==========================================
// CUSTOMER: VIEW APPLICATION DETAILS
// ==========================================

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


// ==========================================
// AGENT: VIEW ASSIGNED APPLICATIONS
// ==========================================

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


// ==========================================
// AGENT: SUBMIT APPLICATION RECOMMENDATION
// ==========================================

async function submitAgentRecommendation(req, res, next) {
  const pool = getPool();
  let client;
  let transactionStarted = false;

  try {
    const { id } = req.params;
    const { notes } = req.body;
    const agentId = req.user.id;

    if (!notes?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Assessment notes are required.",
      });
    }

    client = await pool.connect();

    await client.query("BEGIN");
    transactionStarted = true;

    const applicationResult = await client.query(
      `
      SELECT la.*
      FROM loan_applications la
      JOIN agent_district_assignments ada
        ON ada.agent_id = la.assigned_agent_id
       AND ada.district_id = la.district_id
      WHERE la.id = $1
        AND la.assigned_agent_id = $2
        AND la.status IN ('submitted', 'under_review')
        AND EXISTS (
          SELECT 1
          FROM credit_assessments ca
          WHERE ca.application_id = la.id
            AND ca.agent_id = $2
        )
      FOR UPDATE OF la
      `,
      [id, agentId]
    );

    if (!applicationResult.rows.length) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        success: false,
        message: "Application not found, not assigned to you, or assessment missing.",
      });
    }

    const previousApplication = applicationResult.rows[0];

    const assessmentResult = await client.query(
      `
      UPDATE credit_assessments
      SET
        recommendation_notes = $1,
        notes = $1
      WHERE application_id = $2
        AND agent_id = $3
      RETURNING *
      `,
      [notes.trim(), id, agentId]
    );

    if (!assessmentResult.rows.length) {
      throw new Error("Credit assessment could not be updated.");
    }

    const updatedResult = await client.query(
      `
      UPDATE loan_applications
      SET
        status = 'under_review',
        updated_at = NOW()
      WHERE id = $1
      RETURNING *
      `,
      [id]
    );

    const application = updatedResult.rows[0];

    await createNotification(
      application.customer_id,
      "Application under review",
      `Your loan application ${application.application_number} has received an agent recommendation and is awaiting administrative review.`,
      "loan_application",
      application.id,
      client
    );

    await notifyApplicationAdministrators(
      client,
      "Agent recommendation submitted",
      `An agent has submitted a recommendation for application ${application.application_number}. Administrative review is required.`,
      application.id
    );

    await createAuditLog(client, {
      userId: agentId,
      action: "loan_application_recommendation_submitted",
      entityType: "loan_application",
      entityId: application.id,
      description: `Agent submitted a recommendation for application ${application.application_number}.`,
      oldValues: {
        status: previousApplication.status,
      },
      newValues: {
        status: "under_review",
        recommendationNotes: notes.trim(),
      },
      ipAddress: getIpAddress(req),
    });

    await client.query("COMMIT");
    transactionStarted = false;

    return res.json({
      success: true,
      message: "Agent recommendation submitted for administrative review.",
      application,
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
// ADMIN: VIEW ALL APPLICATIONS
// ==========================================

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


// ==========================================
// ADMIN: MAKE FINAL LOAN DECISION
// ==========================================

async function decideApplication(req, res, next) {
  const pool = getPool();
  let client;
  let transactionStarted = false;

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
    transactionStarted = true;

    const applicationResult = await client.query(
      `
      SELECT
        la.*,
        cp.verification_status
      FROM loan_applications la
      JOIN customer_profiles cp
        ON cp.user_id = la.customer_id
      WHERE la.id = $1
      FOR UPDATE OF la
      `,
      [id]
    );

    if (!applicationResult.rows.length) {
      await client.query("ROLLBACK");
      transactionStarted = false;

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
      transactionStarted = false;

      return res.status(409).json({
        success: false,
        message: "This application has already received a final decision.",
      });
    }

    if (
      decision === "approved" &&
      application.verification_status !== "verified"
    ) {
      await client.query("ROLLBACK");
      transactionStarted = false;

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
      transactionStarted = false;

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

    const updatedApplication = result.rows[0];

    const decisionMessages = {
      approved: {
        title: "Loan application approved",
        message: `Your loan application ${application.application_number} has been approved. Your application is moving to the disbursement stage.`,
      },

      rejected: {
        title: "Loan application update",
        message: `Your loan application ${application.application_number} has been declined. Please review any administrative notes provided.`,
      },

      additional_information: {
        title: "More information required",
        message: `Additional information is required for your loan application ${application.application_number}: ${additionalInformation.trim()}`,
      },

      reverification_required: {
        title: "Re-verification required",
        message: `Your loan application ${application.application_number} requires further customer verification before it can proceed.`,
      },
    };

    const notification = decisionMessages[decision];

    await createNotification(
      application.customer_id,
      notification.title,
      notification.message,
      "loan_application",
      application.id,
      client
    );

    await notifyAssignedAgent(
      client,
      application.assigned_agent_id,
      `Application ${decision.replace(/_/g, " ")}`,
      `Application ${application.application_number} has received an administrative decision: ${decision.replace(/_/g, " ")}.`,
      application.id
    );

    await createAuditLog(client, {
      userId: req.user.id,
      action: `loan_application_${decision}`,
      entityType: "loan_application",
      entityId: application.id,
      description: `Administrator ${decision.replace(/_/g, " ")} application ${application.application_number}.`,
      oldValues: {
        status: application.status,
        approvedAmount: application.approved_amount,
        approvedDuration: application.approved_duration,
      },
      newValues: {
        status: decision,
        approvedAmount: finalAmount,
        approvedDuration: finalDuration,
        notes: notes?.trim() || null,
        additionalInformation:
          decision === "additional_information"
            ? additionalInformation.trim()
            : null,
      },
      ipAddress: getIpAddress(req),
    });

    await client.query("COMMIT");
    transactionStarted = false;

    return res.json({
      success: true,
      message: `Loan application ${decision.replace(/_/g, " ")}.`,
      application: updatedApplication,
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
  submitApplication,
  getMyApplications,
  getMyApplicationDetails,
  getAssignedApplications,
  submitAgentRecommendation,
  getAllApplications,
  decideApplication,
};

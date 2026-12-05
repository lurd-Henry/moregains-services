const { getPool } = require("../config/db");
const {
  createAuditLog,
} = require("../services/auditLogService");
const {
  createNotification,
  notifyRole,
} = require("../services/notificationService");


// AGENT: SUBMIT CREDIT ASSESSMENT
async function submitAssessment(req, res, next) {
  const pool = getPool();
  const client = await pool.connect();

  try {
    const { applicationId } = req.params;

    const {
      monthlyIncome,
      monthlyExpenses,
      existingDebt = 0,
      recommendedAmount,
      recommendation,
      recommendationNotes,
    } = req.body;

    const income = Number(monthlyIncome);
    const expenses = Number(monthlyExpenses);
    const debt = Number(existingDebt);
    const amount = Number(recommendedAmount);

    if (
      !Number.isFinite(income) ||
      !Number.isFinite(expenses) ||
      !Number.isFinite(debt) ||
      !Number.isFinite(amount) ||
      income <= 0 ||
      expenses < 0 ||
      debt < 0 ||
      amount <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter valid income, expenses, debt and recommended amount.",
      });
    }

    const allowedRecommendations = [
      "recommend_approval",
      "recommend_review",
      "recommend_rejection",
    ];

    if (!allowedRecommendations.includes(recommendation)) {
      return res.status(400).json({
        success: false,
        message: "Invalid credit recommendation.",
      });
    }

    if (
      typeof recommendationNotes !== "string" ||
      !recommendationNotes.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Recommendation notes are required.",
      });
    }

    const repaymentCapacity = Math.max(
      0,
      income - expenses - debt
    );

    await client.query("BEGIN");

    // Lock the application while processing the assessment.
    const applicationResult = await client.query(
      `
      SELECT
        la.id,
        la.application_number,
        la.customer_id,
        la.assigned_agent_id,
        la.status,
        cp.district_id
      FROM loan_applications la
      JOIN customer_profiles cp
        ON cp.user_id = la.customer_id
      WHERE la.id = $1
      FOR UPDATE OF la
      `,
      [applicationId]
    );

    if (!applicationResult.rows.length) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Loan application not found.",
      });
    }

    const application = applicationResult.rows[0];

    // Confirm that the agent is assigned to this application.
    if (
      application.assigned_agent_id !== req.user.id
    ) {
      await client.query("ROLLBACK");

      return res.status(403).json({
        success: false,
        message: "You are not assigned to this application.",
      });
    }

    // Confirm district assignment.
    const assignmentResult = await client.query(
      `
      SELECT id
      FROM agent_district_assignments
      WHERE agent_id = $1
        AND district_id = $2
      LIMIT 1
      `,
      [req.user.id, application.district_id]
    );

    if (!assignmentResult.rows.length) {
      await client.query("ROLLBACK");

      return res.status(403).json({
        success: false,
        message: "You are not authorized to assess this district.",
      });
    }

    // A completed field visit is mandatory.
    const visitResult = await client.query(
      `
      SELECT id
      FROM field_visits
      WHERE application_id = $1
        AND agent_id = $2
        AND status = 'completed'
      LIMIT 1
      `,
      [applicationId, req.user.id]
    );

    if (!visitResult.rows.length) {
      await client.query("ROLLBACK");

      return res.status(403).json({
        success: false,
        message: "A completed visit assigned to you is required before assessment.",
      });
    }

    // Prevent assessments on applications that are no longer being reviewed.
    const allowedStatuses = [
      "submitted",
      "under_review",
      "additional_information",
      "reverification_required",
    ];

    if (!allowedStatuses.includes(application.status)) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: "This application can no longer receive a credit assessment.",
      });
    }

    // Check whether an assessment already exists.
    const existingResult = await client.query(
      `
      SELECT *
      FROM credit_assessments
      WHERE application_id = $1
      LIMIT 1
      FOR UPDATE
      `,
      [applicationId]
    );

    const assessmentValues = [
      income,
      expenses,
      debt,
      repaymentCapacity,
      amount,
      recommendation,
      recommendationNotes.trim(),
    ];

    let assessment;
    let action;
    let oldValues = null;

    if (existingResult.rows.length) {
      const existing = existingResult.rows[0];

      if (existing.agent_id !== req.user.id) {
        await client.query("ROLLBACK");

        return res.status(403).json({
          success: false,
          message: "You cannot modify another agent's assessment.",
        });
      }

      oldValues = {
        monthly_income: existing.monthly_income,
        monthly_expenses: existing.monthly_expenses,
        existing_debt: existing.existing_debt,
        repayment_capacity: existing.repayment_capacity,
        recommended_amount: existing.recommended_amount,
        recommendation: existing.recommendation,
        recommendation_notes: existing.recommendation_notes,
      };

      const updateResult = await client.query(
        `
        UPDATE credit_assessments
        SET
          monthly_income = $1,
          monthly_expenses = $2,
          existing_debt = $3,
          repayment_capacity = $4,
          recommended_amount = $5,
          recommendation = $6,
          recommendation_notes = $7,
          notes = $7,
          assessed_at = NOW()
        WHERE id = $8
        RETURNING *
        `,
        [...assessmentValues, existing.id]
      );

      assessment = updateResult.rows[0];
      action = "credit_assessment_updated";
    } else {
      const insertResult = await client.query(
        `
        INSERT INTO credit_assessments (
          application_id,
          agent_id,
          monthly_income,
          monthly_expenses,
          existing_debt,
          repayment_capacity,
          recommended_amount,
          recommendation,
          recommendation_notes,
          notes,
          assessed_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $9, NOW())
        RETURNING *
        `,
        [
          applicationId,
          req.user.id,
          income,
          expenses,
          debt,
          repaymentCapacity,
          amount,
          recommendation,
          recommendationNotes.trim(),
        ]
      );

      assessment = insertResult.rows[0];
      action = "credit_assessment_submitted";
    }

    // Audit log.
    await createAuditLog(client, {
      userId: req.user.id,
      action,
      entityType: "credit_assessment",
      entityId: assessment.id,
      description: `Credit assessment ${existingResult.rows.length ? "updated" : "submitted"} for application ${application.application_number}.`,
      oldValues,
      newValues: {
        application_id: applicationId,
        monthly_income: income,
        monthly_expenses: expenses,
        existing_debt: debt,
        repayment_capacity: repaymentCapacity,
        recommended_amount: amount,
        recommendation,
        recommendation_notes: recommendationNotes.trim(),
      },
      ipAddress: req.ip,
    });

    // Notify the customer.
    await createNotification(
      application.customer_id,
      "Credit Assessment Submitted",
      "An agent has completed your credit assessment. Your application is awaiting administrative review.",
      "loan",
      applicationId,
      client
    );

    // Notify operations administrators.
    await notifyRole(
      "operations_admin",
      "Credit Assessment Submitted",
      `A credit assessment has been submitted for application ${application.application_number}.`,
      "loan",
      applicationId,
      client
    );

    // Notify super administrators.
    await notifyRole(
      "super_admin",
      "Credit Assessment Submitted",
      `A credit assessment has been submitted for application ${application.application_number}.`,
      "loan",
      applicationId,
      client
    );

    await client.query("COMMIT");

    return res.status(
      existingResult.rows.length ? 200 : 201
    ).json({
      success: true,
      message: existingResult.rows.length
        ? "Credit assessment updated successfully."
        : "Credit assessment submitted for administrative review.",
      assessment,
    });

  } catch (error) {
    await client.query("ROLLBACK");
    next(error);

  } finally {
    client.release();
  }
}


// AGENT: VIEW OWN ASSESSMENTS
async function getMyAssessments(req, res, next) {
  try {
    const pool = getPool();

    const result = await pool.query(
      `
      SELECT
        ca.*,
        la.application_number,
        u.full_name AS customer_name
      FROM credit_assessments ca
      JOIN loan_applications la
        ON la.id = ca.application_id
      JOIN users u
        ON u.id = la.customer_id
      WHERE ca.agent_id = $1
      ORDER BY ca.assessed_at DESC
      `,
      [req.user.id]
    );

    return res.json({
      success: true,
      assessments: result.rows,
    });

  } catch (error) {
    next(error);
  }
}


// ADMIN: VIEW ALL ASSESSMENTS
async function getAllAssessments(req, res, next) {
  try {
    const pool = getPool();

    const result = await pool.query(
      `
      SELECT
        ca.*,
        la.application_number,
        customer.full_name AS customer_name,
        agent.full_name AS agent_name
      FROM credit_assessments ca
      JOIN loan_applications la
        ON la.id = ca.application_id
      JOIN users customer
        ON customer.id = la.customer_id
      JOIN users agent
        ON agent.id = ca.agent_id
      ORDER BY ca.assessed_at DESC
      `
    );

    return res.json({
      success: true,
      assessments: result.rows,
    });

  } catch (error) {
    next(error);
  }
}


module.exports = {
  submitAssessment,
  getMyAssessments,
  getAllAssessments,
};

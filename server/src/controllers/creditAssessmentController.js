const { query } = require("../config/db");

// AGENT: SUBMIT CREDIT ASSESSMENT
async function submitAssessment(req, res, next) {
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

    if (!recommendationNotes?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Recommendation notes are required.",
      });
    }

    const visitResult = await query(
      `
      SELECT
        fv.customer_id,
        fv.application_id
      FROM field_visits fv
      JOIN customer_profiles cp
        ON cp.user_id = fv.customer_id
      JOIN agent_district_assignments ada
        ON ada.district_id = cp.district_id
       AND ada.agent_id = fv.agent_id
      WHERE fv.application_id = $1
        AND fv.agent_id = $2
        AND fv.status = 'completed'
      LIMIT 1
      `,
      [applicationId, req.user.id]
    );

    if (!visitResult.rows.length) {
      return res.status(403).json({
        success: false,
        message: "A completed visit assigned to you is required before assessment.",
      });
    }

    const repaymentCapacity = Math.max(
      0,
      income - expenses - debt
    );

    const result = await query(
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

    return res.status(201).json({
      success: true,
      message: "Credit assessment submitted for administrative review.",
      assessment: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
}


// AGENT: VIEW OWN ASSESSMENTS
async function getMyAssessments(req, res, next) {
  try {
    const result = await query(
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
    const result = await query(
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

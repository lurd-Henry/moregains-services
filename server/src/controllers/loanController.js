const { getPool } = require("../config/db");

// =========================================
// ADMIN / FINANCE / OPERATIONS LOAN LIST
// =========================================

const getAllLoans = async (req, res, next) => {
  try {
    const result = await getPool().query(
      `
      SELECT
        l.*,
        u.full_name AS customer_name,
        u.email AS customer_email,
        u.phone AS customer_phone,
        a.application_number,
        a.requested_duration,
        a.approved_duration

      FROM loans l

      INNER JOIN customer_profiles cp
        ON cp.id = l.customer_id

      INNER JOIN users u
        ON u.id = cp.user_id

      LEFT JOIN loan_applications a
        ON a.id = l.application_id

      ORDER BY l.created_at DESC
      `
    );

    return res.json({
      success: true,
      count: result.rowCount,
      loans: result.rows,
    });
  } catch (error) {
    next(error);
  }
};


// =========================================
// CUSTOMER LOANS
// =========================================

async function getMyLoans(req, res, next) {
  try {
    const result = await getPool().query(
      `
      SELECT
        l.*,
        a.application_number,
        a.requested_duration,
        a.approved_duration,
        a.loan_purpose,
        a.status AS application_status

      FROM loans l

      INNER JOIN customer_profiles cp
        ON cp.id = l.customer_id

      LEFT JOIN loan_applications a
        ON a.id = l.application_id

      WHERE cp.user_id = $1

      ORDER BY l.created_at DESC
      `,
      [req.user.id]
    );

    return res.json({
      success: true,
      count: result.rowCount,
      loans: result.rows,
    });
  } catch (error) {
    next(error);
  }
}


// =========================================
// SINGLE LOAN DETAILS
// =========================================

const getLoanById = async (req, res, next) => {
  try {
    let result;

    if (req.user.role === "customer") {
      result = await getPool().query(
        `
        SELECT
          l.*,
          a.application_number,
          a.requested_duration,
          a.approved_duration,
          a.loan_purpose

        FROM loans l

        INNER JOIN customer_profiles cp
          ON cp.id = l.customer_id

        LEFT JOIN loan_applications a
          ON a.id = l.application_id

        WHERE l.id = $1
          AND cp.user_id = $2
        `,
        [req.params.id, req.user.id]
      );
    } else {
      result = await getPool().query(
        `
        SELECT
          l.*,
          a.application_number,
          a.requested_duration,
          a.approved_duration,
          a.loan_purpose,
          u.full_name AS customer_name,
          u.email AS customer_email

        FROM loans l

        INNER JOIN customer_profiles cp
          ON cp.id = l.customer_id

        INNER JOIN users u
          ON u.id = cp.user_id

        LEFT JOIN loan_applications a
          ON a.id = l.application_id

        WHERE l.id = $1
        `,
        [req.params.id]
      );
    }

    if (!result.rowCount) {
      return res.status(404).json({
        success: false,
        message: "Loan not found.",
      });
    }

    const loan = result.rows[0];

    // Retrieve repayment history for this loan.
    const repaymentResult = await getPool().query(
      `
      SELECT
        id,
        loan_id,
        amount,
        payment_method,
        transaction_reference,
        receipt_url,
        status,
        submitted_at,
        confirmed_at,
        rejection_reason

      FROM repayments

      WHERE loan_id = $1

      ORDER BY submitted_at DESC
      `,
      [loan.id]
    );

    return res.json({
      success: true,
      loan: {
        ...loan,
        repayments: repaymentResult.rows,
      },
    });
  } catch (error) {
    next(error);
  }
};


module.exports = {
  getAllLoans,
  getMyLoans,
  getLoanById,
};

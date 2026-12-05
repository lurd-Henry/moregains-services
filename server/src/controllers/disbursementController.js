const { getPool } = require("../config/db");

const generateLoanNumber = () => {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const random = Math.floor(100000 + Math.random() * 900000);

  return `MG-LOAN-${date}-${random}`;
};

// GET ALL DISBURSEMENTS
const getDisbursements = async (req, res, next) => {
  try {
    const result = await getPool().query(
      `SELECT
         d.*,
         a.application_number,
         a.customer_id,
         a.approved_amount,
         u.full_name AS customer_name,
         u.email AS customer_email,
         u.phone AS customer_phone
       FROM disbursements d
       JOIN loan_applications a ON a.id = d.application_id
       JOIN users u ON u.id = a.customer_id
       ORDER BY d.created_at DESC`
    );

    res.json({
      success: true,
      count: result.rowCount,
      disbursements: result.rows
    });
  } catch (error) {
    next(error);
  }
};

// CREATE DISBURSEMENT
const createDisbursement = async (req, res, next) => {
  const { applicationId } = req.params;

  const {
    bank_name,
    account_name,
    account_number
  } = req.body;

  if (!bank_name || !account_name || !account_number) {
    return res.status(400).json({
      success: false,
      message: "Bank name, account name and account number are required."
    });
  }

  if (!/^\d{10}$/.test(String(account_number))) {
    return res.status(400).json({
      success: false,
      message: "Account number must contain exactly 10 digits."
    });
  }

  const client = await getPool().connect();

  try {
    await client.query("BEGIN");

    const application = await client.query(
      `SELECT *
       FROM loan_applications
       WHERE id = $1
       FOR UPDATE`,
      [applicationId]
    );

    if (!application.rowCount) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Loan application not found."
      });
    }

    const loanApplication = application.rows[0];

    if (loanApplication.status !== "approved") {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: "Only approved applications can be disbursed."
      });
    }

    if (
      !loanApplication.approved_amount ||
      !loanApplication.approved_interest_rate ||
      !loanApplication.approved_due_date
    ) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: "Approved loan terms must be completed first."
      });
    }

    const verification = await client.query(
      `SELECT verification_status
       FROM customer_profiles
       WHERE user_id = $1`,
      [loanApplication.customer_id]
    );

    if (
      !verification.rowCount ||
      verification.rows[0].verification_status !== "verified"
    ) {
      await client.query("ROLLBACK");

      return res.status(403).json({
        success: false,
        message: "Customer verification is required."
      });
    }

    const existing = await client.query(
      `SELECT id
       FROM disbursements
       WHERE application_id = $1`,
      [applicationId]
    );

    if (existing.rowCount) {
      await client.query("ROLLBACK");

      return res.status(409).json({
        success: false,
        message: "A disbursement record already exists for this application."
      });
    }

    const result = await client.query(
      `INSERT INTO disbursements (
         application_id,
         amount,
         bank_name,
         account_name,
         account_number,
         status,
         processed_by
       )
       VALUES ($1, $2, $3, $4, $5, 'pending', $6)
       RETURNING *`,
      [
        applicationId,
        loanApplication.approved_amount,
        bank_name,
        account_name,
        account_number,
        req.user.id
      ]
    );

    await client.query("COMMIT");

    res.status(201).json({
      success: true,
      message: "Disbursement record created successfully.",
      disbursement: result.rows[0]
    });
  } catch (error) {
    await client.query("ROLLBACK");
    next(error);
  } finally {
    client.release();
  }
};

// INITIATE DISBURSEMENT
const initiateDisbursement = async (req, res, next) => {
  const { id } = req.params;

  try {
    const result = await getPool().query(
      `UPDATE disbursements
       SET status = 'processing',
           initiated_at = NOW()
       WHERE id = $1
         AND status = 'pending'
       RETURNING *`,
      [id]
    );

    if (!result.rowCount) {
      return res.status(400).json({
        success: false,
        message: "Disbursement not found or cannot be initiated."
      });
    }

    res.json({
      success: true,
      message: "Disbursement marked as processing.",
      disbursement: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

// CONFIRM SUCCESSFUL DISBURSEMENT
const confirmDisbursement = async (req, res, next) => {
  const { id } = req.params;
  const { transaction_reference } = req.body;

  if (
    !transaction_reference ||
    !String(transaction_reference).trim()
  ) {
    return res.status(400).json({
      success: false,
      message: "A valid transaction reference is required."
    });
  }

  const client = await getPool().connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `SELECT
         d.*,
         a.customer_id,
         a.approved_interest_rate,
         a.approved_due_date,
         a.approved_amount,
         a.status AS application_status
       FROM disbursements d
       JOIN loan_applications a ON a.id = d.application_id
       WHERE d.id = $1
       FOR UPDATE OF d, a`,
      [id]
    );

    if (!result.rowCount) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Disbursement not found."
      });
    }

    const disbursement = result.rows[0];

    if (disbursement.status !== "processing") {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: "Only processing disbursements can be confirmed."
      });
    }

    if (disbursement.application_status !== "approved") {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: "The associated application is not approved."
      });
    }

    const reference = String(transaction_reference).trim();

    // Prevent duplicate transaction references.
    const duplicate = await client.query(
      `SELECT id
       FROM disbursements
       WHERE transaction_reference = $1
         AND id <> $2`,
      [reference, id]
    );

    if (duplicate.rowCount) {
      await client.query("ROLLBACK");

      return res.status(409).json({
        success: false,
        message: "This transaction reference has already been used."
      });
    }

    const existingLoan = await client.query(
      `SELECT id
       FROM loans
       WHERE application_id = $1`,
      [disbursement.application_id]
    );

    if (existingLoan.rowCount) {
      await client.query("ROLLBACK");

      return res.status(409).json({
        success: false,
        message: "A loan already exists for this application."
      });
    }

    if (
      !disbursement.approved_interest_rate ||
      !disbursement.approved_due_date
    ) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: "Approved loan terms are missing."
      });
    }

    // Recheck customer verification.
    const verification = await client.query(
      `SELECT verification_status
       FROM customer_profiles
       WHERE user_id = $1`,
      [disbursement.customer_id]
    );

    if (
      !verification.rowCount ||
      verification.rows[0].verification_status !== "verified"
    ) {
      await client.query("ROLLBACK");

      return res.status(403).json({
        success: false,
        message: "Customer verification is no longer valid."
      });
    }

    // Mark disbursement successful.
    const confirmed = await client.query(
      `UPDATE disbursements
       SET status = 'successful',
           transaction_reference = $1,
           confirmed_at = NOW(),
           processed_by = $2,
           updated_at = NOW()
       WHERE id = $3
       RETURNING *`,
      [reference, req.user.id, id]
    );

    // Create active loan only after successful confirmation.
    const loanNumber = generateLoanNumber();

    const loan = await client.query(
      `INSERT INTO loans (
         loan_number,
         application_id,
         customer_id,
         disbursement_id,
         principal,
         amount_paid,
         outstanding_balance,
         interest_rate,
         due_date,
         status,
         activated_at
       )
       VALUES (
         $1, $2, $3, $4, $5, 0, $5, $6, $7, 'active', NOW()
       )
       RETURNING *`,
      [
        loanNumber,
        disbursement.application_id,
        disbursement.customer_id,
        id,
        disbursement.amount,
        disbursement.approved_interest_rate,
        disbursement.approved_due_date
      ]
    );

    await client.query("COMMIT");

    res.json({
      success: true,
      message: "Disbursement confirmed and loan activated successfully.",
      disbursement: confirmed.rows[0],
      loan: loan.rows[0]
    });
  } catch (error) {
    await client.query("ROLLBACK");

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "A duplicate transaction reference or loan record was detected."
      });
    }

    next(error);
  } finally {
    client.release();
  }
};

// MARK DISBURSEMENT AS FAILED
const failDisbursement = async (req, res, next) => {
  const { id } = req.params;
  const { failure_reason } = req.body;

  if (!failure_reason || !String(failure_reason).trim()) {
    return res.status(400).json({
      success: false,
      message: "A failure reason is required."
    });
  }

  try {
    const result = await getPool().query(
      `UPDATE disbursements
       SET status = 'failed',
           failure_reason = $1,
           updated_at = NOW()
       WHERE id = $2
         AND status IN ('pending', 'processing')
       RETURNING *`,
      [failure_reason, id]
    );

    if (!result.rowCount) {
      return res.status(400).json({
        success: false,
        message: "Disbursement not found or cannot be marked as failed."
      });
    }

    res.json({
      success: true,
      message: "Disbursement marked as failed.",
      disbursement: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDisbursements,
  createDisbursement,
  initiateDisbursement,
  confirmDisbursement,
  failDisbursement
};

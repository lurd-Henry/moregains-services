const { getPool } = require("../config/db");

// SUBMIT REPAYMENT
const submitRepayment = async (req, res, next) => {
  const {
    loan_id,
    amount,
    payment_method,
    receipt_url,
    transaction_reference
  } = req.body;

  if (!loan_id || !amount || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
    return res.status(400).json({
      success: false,
      message: "A valid loan ID and repayment amount are required."
    });
  }

  if (!["bank_transfer", "cash_to_agent"].includes(payment_method)) {
    return res.status(400).json({
      success: false,
      message: "Invalid repayment method."
    });
  }

  if (!receipt_url || !String(receipt_url).trim()) {
    return res.status(400).json({
      success: false,
      message: "Payment receipt is required."
    });
  }

  if (
    payment_method === "bank_transfer" &&
    !transaction_reference
  ) {
    return res.status(400).json({
      success: false,
      message: "Bank transaction reference is required."
    });
  }

  if (
    payment_method === "cash_to_agent" &&
    req.user.role !== "agent"
  ) {
    return res.status(403).json({
      success: false,
      message: "Only an assigned agent can submit a cash repayment."
    });
  }

  const client = await getPool().connect();

  try {
    await client.query("BEGIN");

    const loanResult = await client.query(
      `SELECT
         l.*,
         a.assigned_agent_id
       FROM loans l
       JOIN loan_applications a ON a.id = l.application_id
       WHERE l.id = $1
       FOR UPDATE OF l`,
      [loan_id]
    );

    if (!loanResult.rowCount) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Loan not found."
      });
    }

    const loan = loanResult.rows[0];

    if (loan.status !== "active" && loan.status !== "overdue") {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: "This loan is not accepting repayments."
      });
    }

    if (Number(loan.outstanding_balance) <= 0) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: "This loan has already been fully repaid."
      });
    }

    // Customer can only pay their own loan.
    if (
      req.user.role === "customer" &&
      loan.customer_id !== req.user.id
    ) {
      await client.query("ROLLBACK");

      return res.status(403).json({
        success: false,
        message: "You cannot submit repayment for another customer's loan."
      });
    }

    // Agent can only submit cash repayment for assigned customers.
    if (req.user.role === "agent") {
      if (payment_method !== "cash_to_agent") {
        await client.query("ROLLBACK");

        return res.status(403).json({
          success: false,
          message: "Agents can only submit cash repayments."
        });
      }

      if (loan.assigned_agent_id !== req.user.id) {
        await client.query("ROLLBACK");

        return res.status(403).json({
          success: false,
          message: "This customer is not assigned to you."
        });
      }
    }

    if (
      Number(amount) >
      Number(loan.outstanding_balance)
    ) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: "Repayment cannot exceed the outstanding loan balance."
      });
    }

    const reference = transaction_reference
      ? String(transaction_reference).trim()
      : null;

    if (reference) {
      const duplicate = await client.query(
        `SELECT id
         FROM repayments
         WHERE transaction_reference = $1`,
        [reference]
      );

      if (duplicate.rowCount) {
        await client.query("ROLLBACK");

        return res.status(409).json({
          success: false,
          message: "This transaction reference has already been submitted."
        });
      }
    }

    const result = await client.query(
      `INSERT INTO repayments (
         loan_id,
         customer_id,
         amount,
         payment_method,
         submitted_by,
         assigned_agent_id,
         receipt_url,
         transaction_reference,
         status,
         submitted_at,
         confirmation_deadline
       )
       VALUES (
         $1, $2, $3, $4, $5, $6, $7, $8,
         'pending', NOW(), NOW() + INTERVAL '24 hours'
       )
       RETURNING *`,
      [
        loan.id,
        loan.customer_id,
        Number(amount),
        payment_method,
        req.user.id,
        payment_method === "cash_to_agent" ? req.user.id : null,
        receipt_url,
        reference
      ]
    );

    await client.query("COMMIT");

    res.status(201).json({
      success: true,
      message: "Repayment submitted successfully. Awaiting confirmation.",
      repayment: result.rows[0]
    });
  } catch (error) {
    await client.query("ROLLBACK");

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Duplicate repayment reference detected."
      });
    }

    next(error);
  } finally {
    client.release();
  }
};


// CUSTOMER REPAYMENT HISTORY
const getMyRepayments = async (req, res, next) => {
  try {
    const result = await getPool().query(
      `SELECT
         r.*,
         l.loan_number,
         l.outstanding_balance
       FROM repayments r
       JOIN loans l ON l.id = r.loan_id
       WHERE r.customer_id = $1
       ORDER BY r.submitted_at DESC`,
      [req.user.id]
    );

    res.json({
      success: true,
      count: result.rowCount,
      repayments: result.rows
    });
  } catch (error) {
    next(error);
  }
};


// AGENT REPAYMENT HISTORY
const getMyAgentRepayments = async (req, res, next) => {
  try {
    const result = await getPool().query(
      `SELECT
         r.*,
         l.loan_number,
         u.full_name AS customer_name,
         u.phone AS customer_phone
       FROM repayments r
       JOIN loans l ON l.id = r.loan_id
       JOIN users u ON u.id = r.customer_id
       WHERE r.submitted_by = $1
       ORDER BY r.submitted_at DESC`,
      [req.user.id]
    );

    res.json({
      success: true,
      count: result.rowCount,
      repayments: result.rows
    });
  } catch (error) {
    next(error);
  }
};


// ADMIN REPAYMENT LIST
const getAllRepayments = async (req, res, next) => {
  try {
    const result = await getPool().query(
      `SELECT
         r.*,
         l.loan_number,
         l.outstanding_balance,
         u.full_name AS customer_name,
         u.email AS customer_email,
         u.phone AS customer_phone,
         submitter.full_name AS submitted_by_name
       FROM repayments r
       JOIN loans l ON l.id = r.loan_id
       JOIN users u ON u.id = r.customer_id
       LEFT JOIN users submitter ON submitter.id = r.submitted_by
       ORDER BY
         CASE WHEN r.status = 'pending' THEN 0 ELSE 1 END,
         r.submitted_at ASC`
    );

    res.json({
      success: true,
      count: result.rowCount,
      repayments: result.rows
    });
  } catch (error) {
    next(error);
  }
};


// CONFIRM REPAYMENT
const confirmRepayment = async (req, res, next) => {
  const { id } = req.params;

  const client = await getPool().connect();

  try {
    await client.query("BEGIN");

    const repaymentResult = await client.query(
      `SELECT *
       FROM repayments
       WHERE id = $1
       FOR UPDATE`,
      [id]
    );

    if (!repaymentResult.rowCount) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Repayment not found."
      });
    }

    const repayment = repaymentResult.rows[0];

    if (repayment.status !== "pending") {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: "This repayment has already been processed."
      });
    }

    const loanResult = await client.query(
      `SELECT *
       FROM loans
       WHERE id = $1
       FOR UPDATE`,
      [repayment.loan_id]
    );

    if (!loanResult.rowCount) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Associated loan not found."
      });
    }

    const loan = loanResult.rows[0];

    if (
      !["active", "overdue"].includes(loan.status) ||
      Number(repayment.amount) > Number(loan.outstanding_balance)
    ) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: "Repayment cannot be applied to this loan."
      });
    }

    const newAmountPaid =
      Number(loan.amount_paid) + Number(repayment.amount);

    const newOutstanding =
      Number(loan.outstanding_balance) - Number(repayment.amount);

    const newStatus =
      newOutstanding <= 0 ? "completed" : loan.status;

    await client.query(
      `UPDATE loans
       SET amount_paid = $1,
           outstanding_balance = $2,
           status = $3
       WHERE id = $4`,
      [
        newAmountPaid,
        Math.max(0, newOutstanding),
        newStatus,
        loan.id
      ]
    );

    const confirmed = await client.query(
      `UPDATE repayments
       SET status = 'confirmed',
           confirmed_by = $1,
           confirmed_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [req.user.id, id]
    );

    await client.query("COMMIT");

    res.json({
      success: true,
      message: "Repayment confirmed and loan balance updated.",
      repayment: confirmed.rows[0],
      loan_balance: {
        amount_paid: newAmountPaid,
        outstanding_balance: Math.max(0, newOutstanding),
        status: newStatus
      }
    });
  } catch (error) {
    await client.query("ROLLBACK");
    next(error);
  } finally {
    client.release();
  }
};


// REJECT REPAYMENT
const rejectRepayment = async (req, res, next) => {
  const { id } = req.params;
  const { rejection_reason } = req.body;

  if (!rejection_reason || !String(rejection_reason).trim()) {
    return res.status(400).json({
      success: false,
      message: "A rejection reason is required."
    });
  }

  try {
    const result = await getPool().query(
      `UPDATE repayments
       SET status = 'rejected',
           confirmed_by = $1,
           confirmed_at = NOW(),
           rejection_reason = $2
       WHERE id = $3
         AND status = 'pending'
       RETURNING *`,
      [
        req.user.id,
        String(rejection_reason).trim(),
        id
      ]
    );

    if (!result.rowCount) {
      return res.status(400).json({
        success: false,
        message: "Repayment not found or already processed."
      });
    }

    res.json({
      success: true,
      message: "Repayment rejected.",
      repayment: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};


module.exports = {
  submitRepayment,
  getMyRepayments,
  getMyAgentRepayments,
  getAllRepayments,
  confirmRepayment,
  rejectRepayment
};

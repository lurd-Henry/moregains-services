const { getPool } = require("../config/db");

const { createAuditLog } = require("../services/auditLogService");

const {
  createNotification,
  notifyRole
} = require("../services/notificationService");

const updateLoanTerms = async (req, res, next) => {
  const { id } = req.params;
  const { interest_rate, due_date } = req.body;

  if (
    interest_rate === undefined ||
    !Number.isFinite(Number(interest_rate)) ||
    Number(interest_rate) < 0 ||
    Number(interest_rate) > 100
  ) {
    return res.status(400).json({
      success: false,
      message: "Provide a valid interest rate between 0 and 100."
    });
  }

  if (!due_date || Number.isNaN(Date.parse(due_date))) {
    return res.status(400).json({
      success: false,
      message: "A valid repayment due date is required."
    });
  }

  const parsedDueDate = new Date(`${due_date}T00:00:00Z`);

  if (
    Number.isNaN(parsedDueDate.getTime()) ||
    parsedDueDate <= new Date(
      new Date().toISOString().slice(0, 10) + "T00:00:00Z"
    )
  ) {
    return res.status(400).json({
      success: false,
      message: "The due date must be in the future."
    });
  }

  const pool = getPool();
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `SELECT
         id,
         application_number,
         customer_id,
         approved_amount,
         approved_duration,
         approved_interest_rate,
         approved_due_date,
         status
       FROM loan_applications
       WHERE id = $1
       FOR UPDATE`,
      [id]
    );

    if (!result.rowCount || result.rows[0].status !== "approved") {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Approved loan application not found."
      });
    }

    const previous = result.rows[0];

    const updated = await client.query(
      `UPDATE loan_applications
       SET approved_interest_rate = $1,
           approved_due_date = $2
       WHERE id = $3
         AND status = 'approved'
       RETURNING
         id,
         application_number,
         customer_id,
         approved_amount,
         approved_duration,
         approved_interest_rate,
         approved_due_date,
         status`,
      [Number(interest_rate), due_date, id]
    );

    const application = updated.rows[0];

    await createAuditLog(client, {
      userId: req.user.id,
      action: "loan_terms_updated",
      entityType: "loan_application",
      entityId: application.id,
      description: `Approved loan terms updated for application ${application.application_number}.`,
      oldValues: {
        interest_rate: previous.approved_interest_rate,
        due_date: previous.approved_due_date
      },
      newValues: {
        interest_rate: application.approved_interest_rate,
        due_date: application.approved_due_date
      },
      ipAddress: req.ip
    });

    await createNotification(
      application.customer_id,
      "Loan terms updated",
      `The approved interest rate or repayment due date for application ${application.application_number} has been updated.`,
      "loan",
      application.id,
      client
    );

    await notifyRole(
      "super_admin",
      "Approved loan terms updated",
      `Loan terms were updated for application ${application.application_number}.`,
      "loan",
      application.id,
      client
    );

    await client.query("COMMIT");

    return res.json({
      success: true,
      message: "Approved loan terms updated successfully.",
      application
    });

  } catch (error) {
    await client.query("ROLLBACK");
    next(error);
  } finally {
    client.release();
  }
};

module.exports = { updateLoanTerms };

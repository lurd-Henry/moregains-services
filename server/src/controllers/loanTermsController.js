const { getPool } = require("../config/db");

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

  if (new Date(`${due_date}T00:00:00Z`) <= new Date(new Date().toISOString().slice(0, 10) + "T00:00:00Z")) {
    return res.status(400).json({
      success: false,
      message: "The due date must be in the future."
    });
  }

  try {
    const result = await getPool().query(
      `UPDATE loan_applications
       SET approved_interest_rate = $1,
           approved_due_date = $2
       WHERE id = $3
         AND status = 'approved'
       RETURNING id, application_number, approved_amount,
                 approved_duration, approved_interest_rate,
                 approved_due_date, status`,
      [Number(interest_rate), due_date, id]
    );

    if (!result.rowCount) {
      return res.status(404).json({
        success: false,
        message: "Approved loan application not found."
      });
    }

    return res.json({
      success: true,
      message: "Approved loan terms updated successfully.",
      application: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { updateLoanTerms };

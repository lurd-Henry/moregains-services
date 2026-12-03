const { query } = require("../config/db");

async function getBusinessProfile(req, res, next) {
  try {
    const result = await query(
      `
      SELECT
        id,
        customer_id,
        business_name,
        business_type,
        business_address,
        years_in_business,
        monthly_income,
        monthly_expenses,
        employee_count,
        description,
        created_at,
        updated_at
      FROM business_profiles
      WHERE customer_id = $1
      `,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.json({
        success: true,
        businessProfile: null,
      });
    }

    return res.json({
      success: true,
      businessProfile: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
}

async function updateBusinessProfile(req, res, next) {
  try {
    const {
      businessName,
      businessType,
      businessAddress,
      yearsInBusiness,
      monthlyIncome,
      monthlyExpenses,
      employeeCount,
      description,
    } = req.body;

    const result = await query(
      `
      INSERT INTO business_profiles (
        customer_id,
        business_name,
        business_type,
        business_address,
        years_in_business,
        monthly_income,
        monthly_expenses,
        employee_count,
        description
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      ON CONFLICT (customer_id)
      DO UPDATE SET
        business_name = COALESCE(EXCLUDED.business_name, business_profiles.business_name),
        business_type = COALESCE(EXCLUDED.business_type, business_profiles.business_type),
        business_address = COALESCE(EXCLUDED.business_address, business_profiles.business_address),
        years_in_business = COALESCE(EXCLUDED.years_in_business, business_profiles.years_in_business),
        monthly_income = COALESCE(EXCLUDED.monthly_income, business_profiles.monthly_income),
        monthly_expenses = COALESCE(EXCLUDED.monthly_expenses, business_profiles.monthly_expenses),
        employee_count = COALESCE(EXCLUDED.employee_count, business_profiles.employee_count),
        description = COALESCE(EXCLUDED.description, business_profiles.description),
        updated_at = NOW()
      RETURNING *
      `,
      [
        req.user.id,
        businessName?.trim() || null,
        businessType?.trim() || null,
        businessAddress?.trim() || null,
        yearsInBusiness ?? null,
        monthlyIncome ?? null,
        monthlyExpenses ?? null,
        employeeCount ?? null,
        description?.trim() || null,
      ]
    );

    return res.json({
      success: true,
      message: "Business profile updated successfully.",
      businessProfile: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getBusinessProfile,
  updateBusinessProfile,
};

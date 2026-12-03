const { query } = require("../config/db");

function calculateProfileCompletion(profile) {
  const fields = [
    profile.full_name,
    profile.email,
    profile.phone,
    profile.date_of_birth,
    profile.gender,
    profile.address,
    profile.occupation,
    profile.district_id,
  ];

  const completed = fields.filter(
    (value) => value !== null && value !== undefined && String(value).trim() !== ""
  ).length;

  return Math.round((completed / fields.length) * 100);
}

async function getProfile(req, res, next) {
  try {
    const result = await query(
      `
      SELECT
        u.id,
        u.full_name,
        u.email,
        u.phone,
        u.role,
        u.status,
        u.email_verified,
        cp.date_of_birth,
        cp.gender,
        cp.address,
        cp.occupation,
        cp.district_id,
        cp.verification_status,
        cp.profile_completion,
        d.name AS district_name,
        d.state AS district_state
      FROM users u
      LEFT JOIN customer_profiles cp
        ON cp.user_id = u.id
      LEFT JOIN districts d
        ON d.id = cp.district_id
      WHERE u.id = $1
        AND u.role = 'customer'
      `,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Customer profile not found.",
      });
    }

    return res.json({
      success: true,
      profile: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
}

async function updateProfile(req, res, next) {
  try {
    const {
      fullName,
      phone,
      dateOfBirth,
      gender,
      address,
      occupation,
      districtId,
    } = req.body;

    const userResult = await query(
      `
      UPDATE users
      SET
        full_name = COALESCE($1, full_name),
        phone = COALESCE($2, phone),
        updated_at = NOW()
      WHERE id = $3
        AND role = 'customer'
      RETURNING id, full_name, email, phone, role, status
      `,
      [
        fullName !== undefined ? String(fullName).trim() : null,
        phone !== undefined ? String(phone).trim() : null,
        req.user.id,
      ]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Customer account not found.",
      });
    }

    const profileResult = await query(
      `
      INSERT INTO customer_profiles (
        user_id,
        date_of_birth,
        gender,
        address,
        occupation,
        district_id
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (user_id)
      DO UPDATE SET
        date_of_birth = COALESCE(EXCLUDED.date_of_birth, customer_profiles.date_of_birth),
        gender = COALESCE(EXCLUDED.gender, customer_profiles.gender),
        address = COALESCE(EXCLUDED.address, customer_profiles.address),
        occupation = COALESCE(EXCLUDED.occupation, customer_profiles.occupation),
        district_id = COALESCE(EXCLUDED.district_id, customer_profiles.district_id),
        updated_at = NOW()
      RETURNING
        user_id,
        date_of_birth,
        gender,
        address,
        occupation,
        district_id,
        verification_status
      `,
      [
        req.user.id,
        dateOfBirth || null,
        gender || null,
        address !== undefined ? String(address).trim() : null,
        occupation !== undefined ? String(occupation).trim() : null,
        districtId || null,
      ]
    );

    const profile = {
      ...userResult.rows[0],
      ...profileResult.rows[0],
    };

    const completion = calculateProfileCompletion(profile);

    await query(
      `
      UPDATE customer_profiles
      SET
        profile_completion = $1,
        updated_at = NOW()
      WHERE user_id = $2
      `,
      [completion, req.user.id]
    );

    return res.json({
      success: true,
      message: "Customer profile updated successfully.",
      profile: {
        ...profile,
        profile_completion: completion,
      },
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "That phone number is already in use.",
      });
    }

    if (error.code === "23503") {
      return res.status(400).json({
        success: false,
        message: "The selected district does not exist.",
      });
    }

    next(error);
  }
}

module.exports = {
  getProfile,
  updateProfile,
};

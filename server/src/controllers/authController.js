const bcrypt = require("bcryptjs");
const { validationResult } = require("express-validator");

const { getPool, query } = require("../config/db");
const generateToken = require("../utils/generateToken");

function getValidationErrors(req) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const error = new Error("Please check your submitted information.");
    error.statusCode = 400;
    error.details = errors.array();
    throw error;
  }
}

function publicUser(user) {
  return {
    id: user.id,
    fullName: user.full_name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    status: user.status,
  };
}


// ==========================================
// CUSTOMER REGISTRATION
// ==========================================

async function register(req, res, next) {
  const client = await getPool().connect();

  try {
    getValidationErrors(req);

    const { fullName, email, phone, password } = req.body;

    const normalizedEmail = email.trim().toLowerCase();

    const passwordHash = await bcrypt.hash(password, 12);

    await client.query("BEGIN");

    const userResult = await client.query(
      `INSERT INTO users (
        full_name,
        email,
        phone,
        password_hash,
        role
      )
      VALUES ($1, $2, $3, $4, 'customer')
      RETURNING id, full_name, email, phone, role, status`,
      [
        fullName.trim(),
        normalizedEmail,
        phone ? phone.trim() : null,
        passwordHash,
      ]
    );

    const user = userResult.rows[0];

    await client.query(
      `INSERT INTO customer_profiles (user_id)
       VALUES ($1)`,
      [user.id]
    );

    await client.query("COMMIT");

    const token = generateToken(user);

    res.status(201).json({
      success: true,
      message: "Customer account created successfully.",
      user: publicUser(user),
      token,
    });
  } catch (error) {
    await client.query("ROLLBACK");

    if (error.code === "23505") {
      error.statusCode = 409;
      error.message = "An account with this email or phone already exists.";
    }

    next(error);
  } finally {
    client.release();
  }
}


// ==========================================
// LOGIN
// ==========================================

async function login(req, res, next) {
  try {
    getValidationErrors(req);

    const { email, password } = req.body;

    const normalizedEmail = email.trim().toLowerCase();

    const result = await query(
      `SELECT
        id,
        full_name,
        email,
        phone,
        password_hash,
        role,
        status
       FROM users
       WHERE email = $1
       LIMIT 1`,
      [normalizedEmail]
    );

    const user = result.rows[0];

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (user.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Your account is not currently active.",
      });
    }

    await query(
      `UPDATE users
       SET last_login = NOW()
       WHERE id = $1`,
      [user.id]
    );

    const token = generateToken(user);

    res.status(200).json({
      success: true,
      message: "Login successful.",
      user: publicUser(user),
      token,
    });
  } catch (error) {
    next(error);
  }
}


// ==========================================
// CURRENT USER
// ==========================================

async function me(req, res) {
  res.status(200).json({
    success: true,
    user: publicUser(req.user),
  });
}


module.exports = {
  register,
  login,
  me,
};

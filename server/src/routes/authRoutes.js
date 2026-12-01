const express = require("express");
const { body } = require("express-validator");

const {
  register,
  login,
  me,
} = require("../controllers/authController");

const authenticate = require("../middleware/authenticate");

const router = express.Router();


// ==========================================
// CUSTOMER REGISTRATION
// ==========================================

router.post(
  "/register",
  [
    body("fullName")
      .trim()
      .notEmpty()
      .withMessage("Full name is required.")
      .isLength({ max: 150 }),

    body("email")
      .trim()
      .isEmail()
      .withMessage("Enter a valid email address.")
      .normalizeEmail(),

    body("phone")
      .optional({ values: "falsy" })
      .trim()
      .isLength({ min: 7, max: 30 }),

    body("password")
      .isLength({ min: 8 })
      .withMessage("Password must contain at least 8 characters."),
  ],
  register
);


// ==========================================
// LOGIN
// ==========================================

router.post(
  "/login",
  [
    body("email")
      .trim()
      .isEmail()
      .withMessage("Enter a valid email address.")
      .normalizeEmail(),

    body("password")
      .notEmpty()
      .withMessage("Password is required."),
  ],
  login
);


// ==========================================
// CURRENT USER
// ==========================================

router.get("/me", authenticate, me);


module.exports = router;

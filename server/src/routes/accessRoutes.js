const express = require("express");

const authenticate = require("../middleware/authenticate");
const authorizeRoles = require("../middleware/authorizeRoles");

const router = express.Router();

// All routes in this file require authentication.
router.use(authenticate);

// Customer access
router.get(
  "/customer",
  authorizeRoles("customer", "super_admin"),
  (req, res) => {
    res.json({
      success: true,
      message: "Customer access granted.",
      user: req.user,
    });
  }
);

// Agent access
router.get(
  "/agent",
  authorizeRoles("agent", "super_admin"),
  (req, res) => {
    res.json({
      success: true,
      message: "Agent access granted.",
      user: req.user,
    });
  }
);

// Operations administration
router.get(
  "/operations",
  authorizeRoles("operations_admin", "super_admin"),
  (req, res) => {
    res.json({
      success: true,
      message: "Operations access granted.",
      user: req.user,
    });
  }
);

// Finance administration
router.get(
  "/finance",
  authorizeRoles("finance_admin", "super_admin"),
  (req, res) => {
    res.json({
      success: true,
      message: "Finance access granted.",
      user: req.user,
    });
  }
);

// Super administrator only
router.get(
  "/super-admin",
  authorizeRoles("super_admin"),
  (req, res) => {
    res.json({
      success: true,
      message: "Super administrator access granted.",
      user: req.user,
    });
  }
);

module.exports = router;

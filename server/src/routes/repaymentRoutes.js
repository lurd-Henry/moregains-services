const express = require("express");
const router = express.Router();

const {
  submitRepayment,
  getMyRepayments,
  getMyAgentRepayments,
  getAllRepayments,
  confirmRepayment,
  rejectRepayment
} = require("../controllers/repaymentController");

const authenticate = require("../middleware/authenticate");
const authorizeRoles = require("../middleware/authorizeRoles");

router.use(authenticate);

// Customer submits bank transfer repayment.
router.post(
  "/submit",
  authorizeRoles("customer"),
  submitRepayment
);

// Agent submits cash repayment for assigned customer.
router.post(
  "/agent-submit",
  authorizeRoles("agent"),
  submitRepayment
);

// Customer history.
router.get(
  "/my-repayments",
  authorizeRoles("customer"),
  getMyRepayments
);

// Agent history.
router.get(
  "/agent-repayments",
  authorizeRoles("agent"),
  getMyAgentRepayments
);

// Admin repayment management.
router.get(
  "/",
  authorizeRoles("finance_admin", "super_admin"),
  getAllRepayments
);

// Admin confirmation.
router.patch(
  "/:id/confirm",
  authorizeRoles("finance_admin", "super_admin"),
  confirmRepayment
);

// Admin rejection.
router.patch(
  "/:id/reject",
  authorizeRoles("finance_admin", "super_admin"),
  rejectRepayment
);

module.exports = router;

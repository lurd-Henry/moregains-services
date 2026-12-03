const express = require("express");

const authenticate = require("../middleware/authenticate");
const authorizeRoles = require("../middleware/authorizeRoles");

const {
  submitVerification,
  getMyVerification,
  getAssignedVerifications,
  submitAgentReview,
  getAllVerifications,
  decideVerification,
} = require("../controllers/verificationController");

const router = express.Router();

router.use(authenticate);

// CUSTOMER ROUTES
router.post(
  "/submit",
  authorizeRoles("customer"),
  submitVerification
);

router.get(
  "/my-verification",
  authorizeRoles("customer"),
  getMyVerification
);

// AGENT ROUTES
router.get(
  "/assigned",
  authorizeRoles("agent"),
  getAssignedVerifications
);

router.patch(
  "/:id/agent-review",
  authorizeRoles("agent"),
  submitAgentReview
);

// OPERATIONS ADMIN ROUTES
router.get(
  "/",
  authorizeRoles("operations_admin", "super_admin"),
  getAllVerifications
);

router.patch(
  "/:id/decision",
  authorizeRoles("operations_admin", "super_admin"),
  decideVerification
);

module.exports = router;

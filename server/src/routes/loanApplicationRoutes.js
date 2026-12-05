const express = require("express");

const authenticate = require("../middleware/authenticate");
const authorizeRoles = require("../middleware/authorizeRoles");

const {
  submitApplication,
  getMyApplications,
  getMyApplicationDetails,
  getAssignedApplications,
  submitAgentRecommendation,
  getAllApplications,
  decideApplication,
} = require("../controllers/loanApplicationController");

const router = express.Router();

router.use(authenticate);

// CUSTOMER ROUTES
router.post(
  "/",
  authorizeRoles("customer"),
  submitApplication
);

router.get(
  "/my-applications",
  authorizeRoles("customer"),
  getMyApplications
);

router.get(
  "/my-applications/:id",
  authorizeRoles("customer"),
  getMyApplicationDetails
);

// AGENT ROUTES
router.get(
  "/assigned",
  authorizeRoles("agent"),
  getAssignedApplications
);

router.patch(
  "/:id/recommendation",
  authorizeRoles("agent"),
  submitAgentRecommendation
);

// ADMIN ROUTES
router.get(
  "/",
  authorizeRoles("operations_admin", "super_admin"),
  getAllApplications
);

router.patch(
  "/:id/decision",
  authorizeRoles("operations_admin", "super_admin"),
  decideApplication
);

module.exports = router;

const express = require("express");

const authenticate = require("../middleware/authenticate");
const authorizeRoles = require("../middleware/authorizeRoles");

const {
  scheduleVisit,
  getMyVisits,
  completeVisit,
  getAllVisits,
} = require("../controllers/fieldVisitController");

const router = express.Router();

router.use(authenticate);

// Operations Admin schedules visits.
router.post(
  "/",
  authorizeRoles("operations_admin", "super_admin"),
  scheduleVisit
);

// Agents see their assigned visits.
router.get(
  "/my-visits",
  authorizeRoles("agent"),
  getMyVisits
);

// Agents submit visit findings.
router.patch(
  "/:id/complete",
  authorizeRoles("agent"),
  completeVisit
);

// Administrators see all visits.
router.get(
  "/",
  authorizeRoles("operations_admin", "super_admin"),
  getAllVisits
);

module.exports = router;

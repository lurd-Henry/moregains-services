const express = require("express");

const authenticate = require("../middleware/authenticate");
const authorizeRoles = require("../middleware/authorizeRoles");

const {
  submitAssessment,
  getMyAssessments,
  getAllAssessments,
} = require("../controllers/creditAssessmentController");

const router = express.Router();

router.use(authenticate);

// Agent submits assessment.
router.post(
  "/:applicationId",
  authorizeRoles("agent"),
  submitAssessment
);

// Agent views own assessments.
router.get(
  "/my-assessments",
  authorizeRoles("agent"),
  getMyAssessments
);

// Operations Admin reviews assessments.
router.get(
  "/",
  authorizeRoles("operations_admin", "super_admin"),
  getAllAssessments
);

module.exports = router;

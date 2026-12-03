const express = require("express");

const authenticate = require("../middleware/authenticate");
const authorizeRoles = require("../middleware/authorizeRoles");

const {
  getDistricts,
  createDistrict,
  updateDistrict,
  getAgents,
  assignAgent,
  removeAgent,
  getMyDistricts,
} = require("../controllers/districtController");

const router = express.Router();

router.use(authenticate);

// All authenticated users can view active districts.
// The controller currently returns all districts; we will restrict
// administrative visibility and customer-facing visibility separately.
router.get(
  "/",
  authorizeRoles(
    "customer",
    "agent",
    "operations_admin",
    "finance_admin",
    "super_admin"
  ),
  getDistricts
);

// Only operations admins and super admins manage districts.
router.post(
  "/",
  authorizeRoles("operations_admin", "super_admin"),
  createDistrict
);

router.patch(
  "/:id",
  authorizeRoles("operations_admin", "super_admin"),
  updateDistrict
);

// Agent management
router.get(
  "/agents",
  authorizeRoles("operations_admin", "super_admin"),
  getAgents
);

router.post(
  "/assign-agent",
  authorizeRoles("operations_admin", "super_admin"),
  assignAgent
);

router.delete(
  "/assign-agent/:agentId/:districtId",
  authorizeRoles("operations_admin", "super_admin"),
  removeAgent
);

// An agent can only retrieve their own assigned districts.
router.get(
  "/my-districts",
  authorizeRoles("agent", "super_admin"),
  getMyDistricts
);

module.exports = router;

const express = require("express");

const authenticate = require("../middleware/authenticate");
const authorizeRoles = require("../middleware/authorizeRoles");

const {
  getProfile,
  updateProfile,
} = require("../controllers/customerProfileController");

const {
  getBusinessProfile,
  updateBusinessProfile,
} = require("../controllers/businessProfileController");

const router = express.Router();

// Every route requires authentication and customer access.
router.use(authenticate);
router.use(authorizeRoles("customer", "super_admin"));

// Personal profile
router.get("/", getProfile);
router.patch("/", updateProfile);

// Business profile
router.get("/business", getBusinessProfile);
router.patch("/business", updateBusinessProfile);

module.exports = router;

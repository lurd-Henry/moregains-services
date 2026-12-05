const express = require("express");
const router = express.Router();

const {
  getDisbursements,
  createDisbursement,
  initiateDisbursement,
  confirmDisbursement,
  failDisbursement
} = require("../controllers/disbursementController");

const authenticate = require("../middleware/authenticate");
const authorizeRoles = require("../middleware/authorizeRoles");

router.use(authenticate);

router.get(
  "/",
  authorizeRoles("finance_admin", "operations_admin", "super_admin"),
  getDisbursements
);

router.post(
  "/:applicationId",
  authorizeRoles("finance_admin", "super_admin"),
  createDisbursement
);

router.patch(
  "/:id/initiate",
  authorizeRoles("finance_admin", "super_admin"),
  initiateDisbursement
);

router.patch(
  "/:id/confirm",
  authorizeRoles("finance_admin", "super_admin"),
  confirmDisbursement
);

router.patch(
  "/:id/fail",
  authorizeRoles("finance_admin", "super_admin"),
  failDisbursement
);

module.exports = router;

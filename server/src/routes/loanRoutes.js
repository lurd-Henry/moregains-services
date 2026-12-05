const express = require("express");
const router = express.Router();

const {
  getAllLoans,
  getMyLoans,
  getLoanById
} = require("../controllers/loanController");

const authenticate = require("../middleware/authenticate");
const authorizeRoles = require("../middleware/authorizeRoles");

router.use(authenticate);

router.get(
  "/my-loans",
  authorizeRoles("customer"),
  getMyLoans
);

router.get(
  "/",
  authorizeRoles(
    "finance_admin",
    "operations_admin",
    "super_admin"
  ),
  getAllLoans
);

router.get(
  "/:id",
  authorizeRoles(
    "customer",
    "finance_admin",
    "operations_admin",
    "super_admin"
  ),
  getLoanById
);

module.exports = router;

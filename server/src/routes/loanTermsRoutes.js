const express = require("express");
const router = express.Router();

const {
  updateLoanTerms
} = require("../controllers/loanTermsController");

const authenticate = require("../middleware/authenticate");
const authorizeRoles = require("../middleware/authorizeRoles");

router.use(authenticate);

router.patch(
  "/:id/terms",
  authorizeRoles("operations_admin", "super_admin"),
  updateLoanTerms
);

module.exports = router;

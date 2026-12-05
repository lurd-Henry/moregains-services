const express = require("express");

const router = express.Router();

const {
    getLedger,
    getLedgerSummary
} = require("../controllers/ledgerController");

const authenticate = require("../middleware/authenticate");

const authorizeRoles = require("../middleware/authorizeRoles");

router.use(authenticate);

router.get(
    "/",
    authorizeRoles(
        "finance_admin",
        "operations_admin",
        "super_admin"
    ),
    getLedger
);

router.get(
    "/summary",
    authorizeRoles(
        "finance_admin",
        "super_admin"
    ),
    getLedgerSummary
);

module.exports = router;

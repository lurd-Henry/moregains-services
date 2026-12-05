const express = require("express");

const router = express.Router();

const {
    getOverviewReport,
    getCustomerReport,
    getLoanReport,
    getDisbursementReport,
    getRepaymentReport,
    getAgentReport,
    getDistrictReport,
    getFinancialTrend
} = require("../controllers/reportController");

const authenticate = require("../middleware/authenticate");

const authorizeRoles = require("../middleware/authorizeRoles");

router.use(authenticate);

// GENERAL OVERVIEW
router.get(
    "/overview",
    authorizeRoles("super_admin", "operations_admin"),
    getOverviewReport
);

// CUSTOMER REPORT
router.get(
    "/customers",
    authorizeRoles("super_admin", "operations_admin"),
    getCustomerReport
);

// LOAN REPORT
router.get(
    "/loans",
    authorizeRoles("super_admin", "operations_admin", "finance_admin"),
    getLoanReport
);

// DISBURSEMENT REPORT
router.get(
    "/disbursements",
    authorizeRoles("super_admin", "finance_admin"),
    getDisbursementReport
);

// REPAYMENT REPORT
router.get(
    "/repayments",
    authorizeRoles("super_admin", "finance_admin"),
    getRepaymentReport
);

// AGENT REPORT
router.get(
    "/agents",
    authorizeRoles("super_admin", "operations_admin"),
    getAgentReport
);

// DISTRICT REPORT
router.get(
    "/districts",
    authorizeRoles("super_admin", "operations_admin"),
    getDistrictReport
);

// FINANCIAL TREND
router.get(
    "/financial-trends",
    authorizeRoles("super_admin", "finance_admin"),
    getFinancialTrend
);

module.exports = router;

const express = require("express");

const authenticate = require("../middleware/authenticate");
const authorizeRoles = require("../middleware/authorizeRoles");

const uploadReceipt = require("../middleware/uploadReceipt");

const {
    submitRepayment,
    getMyRepayments,
    getMyRepaymentDetails,
    getMyAgentRepayments,
    getAllRepayments,
    confirmRepayment,
    rejectRepayment
} = require("../controllers/repaymentController");

const router = express.Router();

router.use(authenticate);


// CUSTOMER
router.post(
    "/submit",
    authorizeRoles("customer"),
    uploadReceipt.single("receipt"),
    submitRepayment
);

router.get(
    "/my-repayments",
    authorizeRoles("customer"),
    getMyRepayments
);

router.get(
    "/my-repayments/:id",
    authorizeRoles("customer"),
    getMyRepaymentDetails
);


// AGENT
router.post(
    "/agent-submit",
    authorizeRoles("agent"),
    uploadReceipt.single("receipt"),
    submitRepayment
);

router.get(
    "/agent-repayments",
    authorizeRoles("agent"),
    getMyAgentRepayments
);


// ADMIN
router.get(
    "/",
    authorizeRoles(
        "finance_admin",
        "super_admin"
    ),
    getAllRepayments
);

router.patch(
    "/:id/confirm",
    authorizeRoles(
        "finance_admin",
        "super_admin"
    ),
    confirmRepayment
);

router.patch(
    "/:id/reject",
    authorizeRoles(
        "finance_admin",
        "super_admin"
    ),
    rejectRepayment
);

module.exports = router;

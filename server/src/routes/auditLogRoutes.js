const express = require("express");

const router = express.Router();

const {
    getAuditLogs,
    getAuditLogById
} = require("../controllers/auditLogController");

const authenticate = require("../middleware/authenticate");

const authorizeRoles = require("../middleware/authorizeRoles");

router.use(authenticate);

router.use(
    authorizeRoles("super_admin")
);

router.get("/", getAuditLogs);

router.get("/:id", getAuditLogById);

module.exports = router;

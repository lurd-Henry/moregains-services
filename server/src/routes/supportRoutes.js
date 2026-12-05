const express = require("express");

const router = express.Router();

const {
  createTicket,
  getMyTickets,
  getAllTickets,
  getTicketById,
  replyToTicket,
  updateTicketStatus
} = require("../controllers/supportController");

const authenticate = require("../middleware/authenticate");

const authorizeRoles = require("../middleware/authorizeRoles");

router.use(authenticate);


// =========================================
// CUSTOMER ROUTES
// =========================================

router.post(
  "/",
  authorizeRoles("customer"),
  createTicket
);

router.get(
  "/my-tickets",
  authorizeRoles("customer"),
  getMyTickets
);


// =========================================
// ADMIN ROUTES
// =========================================

router.get(
  "/",
  authorizeRoles("operations_admin", "super_admin"),
  getAllTickets
);

router.patch(
  "/:id/status",
  authorizeRoles("operations_admin", "super_admin"),
  updateTicketStatus
);


// =========================================
// SHARED TICKET ROUTES
// =========================================

router.get(
  "/:id",
  authorizeRoles("customer", "operations_admin", "super_admin"),
  getTicketById
);

router.post(
  "/:id/reply",
  authorizeRoles("customer", "operations_admin", "super_admin"),
  replyToTicket
);


module.exports = router;

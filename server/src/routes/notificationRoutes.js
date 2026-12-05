const express = require("express");

const router = express.Router();

const {
    getMyNotifications,
    getUnreadCount,
    markNotificationAsRead,
    markAllAsRead
} = require("../controllers/notificationController");

const authenticate = require("../middleware/authenticate");

router.use(authenticate);

router.get("/", getMyNotifications);

router.get("/unread-count", getUnreadCount);

router.patch("/read-all", markAllAsRead);

router.patch("/:id/read", markNotificationAsRead);

module.exports = router;

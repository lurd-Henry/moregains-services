const { query } = require("../config/db");

const getMyNotifications = async (req, res, next) => {
    try {
        const {
            page = 1,
            limit = 20,
            unread_only
        } = req.query;

        const currentPage = Math.max(1, Number(page) || 1);

        const pageLimit = Math.min(
            100,
            Math.max(1, Number(limit) || 20)
        );

        const offset = (currentPage - 1) * pageLimit;

        const conditions = ["user_id = $1"];

        if (unread_only === "true") {
            conditions.push("is_read = FALSE");
        }

        const whereClause = conditions.join(" AND ");

        const result = await query(
            `SELECT
                id,
                title,
                message,
                type,
                related_record_id,
                is_read,
                created_at
            FROM notifications
            WHERE ${whereClause}
            ORDER BY created_at DESC
            LIMIT $2
            OFFSET $3`,
            [
                req.user.id,
                pageLimit,
                offset
            ]
        );

        const countResult = await query(
            `SELECT
                COUNT(*) FILTER (
                    WHERE is_read = FALSE
                ) AS unread_count,
                COUNT(*) AS total_count
            FROM notifications
            WHERE user_id = $1`,
            [req.user.id]
        );

        res.json({
            success: true,
            page: currentPage,
            limit: pageLimit,
            notifications: result.rows,
            unreadCount: Number(
                countResult.rows[0].unread_count
            ),
            totalCount: Number(
                countResult.rows[0].total_count
            )
        });

    } catch (error) {
        next(error);
    }
};

const getUnreadCount = async (req, res, next) => {
    try {
        const result = await query(
            `SELECT COUNT(*) AS unread_count
            FROM notifications
            WHERE user_id = $1
            AND is_read = FALSE`,
            [req.user.id]
        );

        res.json({
            success: true,
            unreadCount: Number(
                result.rows[0].unread_count
            )
        });

    } catch (error) {
        next(error);
    }
};

const markNotificationAsRead = async (req, res, next) => {
    try {
        const { id } = req.params;

        const result = await query(
            `UPDATE notifications
            SET is_read = TRUE
            WHERE id = $1
            AND user_id = $2
            RETURNING *`,
            [
                id,
                req.user.id
            ]
        );

        if (!result.rows.length) {
            return res.status(404).json({
                success: false,
                message: "Notification not found."
            });
        }

        res.json({
            success: true,
            message: "Notification marked as read.",
            notification: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
};

const markAllAsRead = async (req, res, next) => {
    try {
        await query(
            `UPDATE notifications
            SET is_read = TRUE
            WHERE user_id = $1
            AND is_read = FALSE`,
            [req.user.id]
        );

        res.json({
            success: true,
            message: "All notifications marked as read."
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getMyNotifications,
    getUnreadCount,
    markNotificationAsRead,
    markAllAsRead
};

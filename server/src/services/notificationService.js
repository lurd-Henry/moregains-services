const { query } = require("../config/db");

async function createNotification(
    userId,
    title,
    message,
    type = "general",
    relatedRecordId = null,
    client = null
) {
    if (!userId || !title || !message) {
        throw new Error("Notification information is incomplete.");
    }

    const database = client || {
        query
    };

    const result = await database.query(
        `INSERT INTO notifications (
            user_id,
            title,
            message,
            type,
            related_record_id,
            is_read
        )
        VALUES ($1, $2, $3, $4, $5, FALSE)
        RETURNING *`,
        [
            userId,
            title,
            message,
            type,
            relatedRecordId
        ]
    );

    return result.rows[0];
}

async function notifyRole(
    role,
    title,
    message,
    type = "general",
    relatedRecordId = null,
    client = null
) {
    const database = client || {
        query
    };

    const result = await database.query(
        `INSERT INTO notifications (
            user_id,
            title,
            message,
            type,
            related_record_id,
            is_read
        )
        SELECT
            id,
            $2,
            $3,
            $4,
            $5,
            FALSE
        FROM users
        WHERE role = $1
        AND status = 'active'
        RETURNING *`,
        [
            role,
            title,
            message,
            type,
            relatedRecordId
        ]
    );

    return result.rows;
}

module.exports = {
    createNotification,
    notifyRole
};

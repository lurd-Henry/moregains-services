async function createAuditLog(client, data) {
    const {
        userId,
        action,
        entityType,
        entityId,
        description,
        oldValues,
        newValues,
        ipAddress
    } = data;

    if (!action || !entityType) {
        throw new Error("Audit log action and entity type are required.");
    }

    const database = client || require("../config/db");

    const result = await database.query(
        `INSERT INTO audit_logs (
            user_id,
            action,
            entity_type,
            entity_id,
            description,
            old_values,
            new_values,
            ip_address
        )
        VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8
        )
        RETURNING *`,
        [
            userId || null,
            action,
            entityType,
            entityId || null,
            description || null,
            oldValues ? JSON.stringify(oldValues) : null,
            newValues ? JSON.stringify(newValues) : null,
            ipAddress || null
        ]
    );

    return result.rows[0];
}

module.exports = {
    createAuditLog
};

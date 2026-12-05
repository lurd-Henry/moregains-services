const { query } = require("../config/db");

const getAuditLogs = async (req, res, next) => {
    try {
        const {
            user_id,
            action,
            entity_type,
            start_date,
            end_date,
            page = 1,
            limit = 50
        } = req.query;

        const currentPage = Math.max(
            1,
            Number(page) || 1
        );

        const pageLimit = Math.min(
            100,
            Math.max(1, Number(limit) || 50)
        );

        const offset = (currentPage - 1) * pageLimit;

        const conditions = [];
        const values = [];

        if (user_id) {
            values.push(user_id);
            conditions.push(`a.user_id = $${values.length}`);
        }

        if (action) {
            values.push(action);
            conditions.push(`a.action = $${values.length}`);
        }

        if (entity_type) {
            values.push(entity_type);
            conditions.push(`a.entity_type = $${values.length}`);
        }

        if (start_date) {
            values.push(start_date);
            conditions.push(`a.created_at >= $${values.length}`);
        }

        if (end_date) {
            values.push(end_date);
            conditions.push(`a.created_at < ($${values.length}::date + INTERVAL '1 day')`);
        }

        const whereClause = conditions.length
            ? `WHERE ${conditions.join(" AND ")}`
            : "";

        values.push(pageLimit);
        const limitPosition = values.length;

        values.push(offset);
        const offsetPosition = values.length;

        const result = await query(
            `SELECT
                a.id,
                a.user_id,
                u.full_name AS performed_by,
                u.email AS actor_email,
                u.role AS actor_role,
                a.action,
                a.entity_type,
                a.entity_id,
                a.description,
                a.old_values,
                a.new_values,
                a.ip_address,
                a.created_at
            FROM audit_logs a
            LEFT JOIN users u ON u.id = a.user_id
            ${whereClause}
            ORDER BY a.created_at DESC
            LIMIT $${limitPosition}
            OFFSET $${offsetPosition}`,
            values
        );

        res.json({
            success: true,
            page: currentPage,
            limit: pageLimit,
            count: result.rows.length,
            logs: result.rows
        });

    } catch (error) {
        next(error);
    }
};

const getAuditLogById = async (req, res, next) => {
    try {
        const result = await query(
            `SELECT
                a.*,
                u.full_name AS performed_by,
                u.email AS actor_email,
                u.role AS actor_role
            FROM audit_logs a
            LEFT JOIN users u ON u.id = a.user_id
            WHERE a.id = $1`,
            [req.params.id]
        );

        if (!result.rows.length) {
            return res.status(404).json({
                success: false,
                message: "Audit log not found."
            });
        }

        res.json({
            success: true,
            log: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAuditLogs,
    getAuditLogById
};

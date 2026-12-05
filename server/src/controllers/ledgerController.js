const { query } = require("../config/db");

const getLedger = async (req, res, next) => {
    try {
        const {
            loan_id,
            customer_id,
            entry_type,
            page = 1,
            limit = 50
        } = req.query;

        const currentPage = Math.max(1, Number(page) || 1);
        const pageLimit = Math.min(
            100,
            Math.max(1, Number(limit) || 50)
        );

        const offset = (currentPage - 1) * pageLimit;

        const conditions = [];
        const values = [];

        if (loan_id) {
            values.push(loan_id);
            conditions.push(`loan_id = $${values.length}`);
        }

        if (customer_id) {
            values.push(customer_id);
            conditions.push(`customer_id = $${values.length}`);
        }

        if (entry_type) {
            values.push(entry_type);
            conditions.push(`entry_type = $${values.length}`);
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
                id,
                transaction_group_id,
                account_code,
                account_name,
                entry_type,
                debit,
                credit,
                loan_id,
                customer_id,
                source_type,
                source_id,
                transaction_reference,
                description,
                created_by,
                created_at
            FROM financial_ledger
            ${whereClause}
            ORDER BY created_at DESC
            LIMIT $${limitPosition}
            OFFSET $${offsetPosition}`,
            values
        );

        res.json({
            success: true,
            count: result.rows.length,
            page: currentPage,
            limit: pageLimit,
            entries: result.rows
        });
    } catch (error) {
        next(error);
    }
};

const getLedgerSummary = async (req, res, next) => {
    try {
        const result = await query(
            `SELECT
                account_code,
                account_name,
                COALESCE(SUM(debit), 0) AS total_debit,
                COALESCE(SUM(credit), 0) AS total_credit,
                COALESCE(SUM(debit - credit), 0) AS balance
            FROM financial_ledger
            GROUP BY account_code, account_name
            ORDER BY account_code`
        );

        res.json({
            success: true,
            accounts: result.rows
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getLedger,
    getLedgerSummary
};

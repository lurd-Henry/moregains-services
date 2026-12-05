const { query } = require("../config/db");

// OVERVIEW REPORT
const getOverviewReport = async (req, res, next) => {
    try {
        const result = await query(`
            SELECT
                (SELECT COUNT(*)
                 FROM users
                 WHERE role = 'customer') AS total_customers,

                (SELECT COUNT(*)
                 FROM customer_profiles
                 WHERE verification_status = 'verified')
                 AS verified_customers,

                (SELECT COUNT(*)
                 FROM loan_applications)
                 AS total_applications,

                (SELECT COUNT(*)
                 FROM loan_applications
                 WHERE status = 'approved')
                 AS approved_applications,

                (SELECT COUNT(*)
                 FROM loans
                 WHERE status IN ('active', 'overdue'))
                 AS active_loans,

                (SELECT COUNT(*)
                 FROM loans
                 WHERE status = 'completed')
                 AS completed_loans,

                (SELECT COALESCE(SUM(amount), 0)
                 FROM disbursements
                 WHERE status = 'successful')
                 AS total_disbursed,

                (SELECT COALESCE(SUM(amount), 0)
                 FROM repayments
                 WHERE status = 'confirmed')
                 AS total_repaid,

                (SELECT COALESCE(SUM(outstanding_balance), 0)
                 FROM loans
                 WHERE status IN ('active', 'overdue'))
                 AS total_outstanding
        `);

        res.json({
            success: true,
            report: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
};


// CUSTOMER REPORT
const getCustomerReport = async (req, res, next) => {
    try {
        const result = await query(`
            SELECT
                COUNT(*) AS total_customers,

                COUNT(*) FILTER (
                    WHERE cp.verification_status = 'verified'
                ) AS verified,

                COUNT(*) FILTER (
                    WHERE cp.verification_status = 'pending'
                ) AS pending,

                COUNT(*) FILTER (
                    WHERE cp.verification_status = 'rejected'
                ) AS rejected,

                COUNT(*) FILTER (
                    WHERE cp.verification_status = 'not_started'
                ) AS not_started,

                COUNT(*) FILTER (
                    WHERE cp.verification_status = 'requires_attention'
                ) AS requires_attention

            FROM users u

            LEFT JOIN customer_profiles cp
                ON cp.user_id = u.id

            WHERE u.role = 'customer'
        `);

        res.json({
            success: true,
            report: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
};


// LOAN REPORT
const getLoanReport = async (req, res, next) => {
    try {
        const result = await query(`
            SELECT
                COUNT(*) AS total_loans,

                COUNT(*) FILTER (
                    WHERE status = 'active'
                ) AS active_loans,

                COUNT(*) FILTER (
                    WHERE status = 'overdue'
                ) AS overdue_loans,

                COUNT(*) FILTER (
                    WHERE status = 'completed'
                ) AS completed_loans,

                COALESCE(
                    SUM(principal),
                    0
                ) AS total_principal,

                COALESCE(
                    SUM(amount_paid),
                    0
                ) AS total_amount_paid,

                COALESCE(
                    SUM(outstanding_balance),
                    0
                ) AS outstanding_balance

            FROM loans
        `);

        res.json({
            success: true,
            report: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
};


// DISBURSEMENT REPORT
const getDisbursementReport = async (req, res, next) => {
    try {
        const result = await query(`
            SELECT
                COUNT(*) AS total_disbursements,

                COUNT(*) FILTER (
                    WHERE status = 'successful'
                ) AS successful,

                COUNT(*) FILTER (
                    WHERE status = 'pending'
                ) AS pending,

                COUNT(*) FILTER (
                    WHERE status = 'processing'
                ) AS processing,

                COUNT(*) FILTER (
                    WHERE status = 'failed'
                ) AS failed,

                COALESCE(
                    SUM(amount) FILTER (
                        WHERE status = 'successful'
                    ),
                    0
                ) AS successful_amount

            FROM disbursements
        `);

        res.json({
            success: true,
            report: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
};


// REPAYMENT REPORT
const getRepaymentReport = async (req, res, next) => {
    try {
        const result = await query(`
            SELECT
                COUNT(*) AS total_repayments,

                COUNT(*) FILTER (
                    WHERE status = 'confirmed'
                ) AS confirmed,

                COUNT(*) FILTER (
                    WHERE status = 'pending'
                ) AS pending,

                COUNT(*) FILTER (
                    WHERE status = 'rejected'
                ) AS rejected,

                COUNT(*) FILTER (
                    WHERE status = 'pending'
                    AND confirmation_deadline < NOW()
                ) AS overdue_confirmations,

                COALESCE(
                    SUM(amount) FILTER (
                        WHERE status = 'confirmed'
                    ),
                    0
                ) AS total_collected

            FROM repayments
        `);

        res.json({
            success: true,
            report: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
};


// AGENT PERFORMANCE REPORT
const getAgentReport = async (req, res, next) => {
    try {
        const result = await query(`
            SELECT
                u.id AS agent_id,
                u.full_name,
                ap.agent_code,

                COUNT(DISTINCT la.id)
                    AS assigned_applications,

                COUNT(DISTINCT fv.id)
                    AS total_field_visits,

                COUNT(DISTINCT ca.id)
                    AS total_assessments,

                COUNT(DISTINCT v.id)
                    AS total_verifications

            FROM users u

            INNER JOIN agent_profiles ap
                ON ap.user_id = u.id

            LEFT JOIN loan_applications la
                ON la.assigned_agent_id = u.id

            LEFT JOIN field_visits fv
                ON fv.agent_id = u.id

            LEFT JOIN credit_assessments ca
                ON ca.agent_id = u.id

            LEFT JOIN verifications v
                ON v.assigned_agent_id = u.id

            WHERE u.role = 'agent'

            GROUP BY
                u.id,
                u.full_name,
                ap.agent_code

            ORDER BY assigned_applications DESC
        `);

        res.json({
            success: true,
            agents: result.rows
        });

    } catch (error) {
        next(error);
    }
};


// DISTRICT PERFORMANCE REPORT
const getDistrictReport = async (req, res, next) => {
    try {
        const result = await query(`
            SELECT
                d.id AS district_id,
                d.name AS district_name,
                d.state,

                COUNT(DISTINCT cp.user_id)
                    AS total_customers,

                COUNT(DISTINCT la.id)
                    AS total_applications,

                COUNT(DISTINCT l.id)
                    AS total_loans,

                COALESCE(
                    SUM(DISTINCT l.outstanding_balance),
                    0
                ) AS outstanding_balance

            FROM districts d

            LEFT JOIN customer_profiles cp
                ON cp.district_id = d.id

            LEFT JOIN loan_applications la
                ON la.district_id = d.id

            LEFT JOIN loans l
                ON l.application_id = la.id

            GROUP BY d.id, d.name, d.state

            ORDER BY total_customers DESC
        `);

        res.json({
            success: true,
            districts: result.rows
        });

    } catch (error) {
        next(error);
    }
};


// MONTHLY FINANCIAL TREND
const getFinancialTrend = async (req, res, next) => {
    try {
        const result = await query(`
            WITH months AS (
                SELECT generate_series(
                    date_trunc('month', NOW()) - INTERVAL '11 months',
                    date_trunc('month', NOW()),
                    INTERVAL '1 month'
                ) AS month
            ),

            disbursement_totals AS (
                SELECT
                    date_trunc('month', created_at) AS month,
                    SUM(amount) AS total
                FROM disbursements
                WHERE status = 'successful'
                GROUP BY 1
            ),

            repayment_totals AS (
                SELECT
                    date_trunc('month', confirmed_at) AS month,
                    SUM(amount) AS total
                FROM repayments
                WHERE status = 'confirmed'
                GROUP BY 1
            )

            SELECT
                months.month,

                COALESCE(
                    disbursement_totals.total,
                    0
                ) AS disbursed,

                COALESCE(
                    repayment_totals.total,
                    0
                ) AS repaid

            FROM months

            LEFT JOIN disbursement_totals
                ON disbursement_totals.month = months.month

            LEFT JOIN repayment_totals
                ON repayment_totals.month = months.month

            ORDER BY months.month
        `);

        res.json({
            success: true,
            trends: result.rows
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    getOverviewReport,
    getCustomerReport,
    getLoanReport,
    getDisbursementReport,
    getRepaymentReport,
    getAgentReport,
    getDistrictReport,
    getFinancialTrend
};

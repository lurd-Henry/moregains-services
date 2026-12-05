const { randomUUID } = require("crypto");
const { getPool } = require("../config/db");

const {
    recordBalancedTransaction
} = require("../services/ledgerService");

const {
    createNotification
} = require("../services/notificationService");

const {
    createAuditLog
} = require("../services/auditLogService");


const generateLoanNumber = () => {
    return `MG-LOAN-${randomUUID().replace(/-/g, "").slice(0, 16).toUpperCase()}`;
};


// GET ALL DISBURSEMENTS
const getDisbursements = async (req, res, next) => {
    try {
        const result = await getPool().query(
            `SELECT
                d.*,
                a.application_number,
                a.customer_id,
                a.approved_amount,
                u.full_name AS customer_name,
                u.email AS customer_email,
                u.phone AS customer_phone
            FROM disbursements d
            JOIN loan_applications a
                ON a.id = d.application_id
            JOIN users u
                ON u.id = a.customer_id
            ORDER BY d.created_at DESC`
        );

        res.json({
            success: true,
            count: result.rowCount,
            disbursements: result.rows
        });

    } catch (error) {
        next(error);
    }
};


// CREATE DISBURSEMENT
const createDisbursement = async (req, res, next) => {
    const { applicationId } = req.params;

    const {
        bank_name,
        account_name,
        account_number
    } = req.body;

    if (!bank_name || !account_name || !account_number) {
        return res.status(400).json({
            success: false,
            message: "Bank name, account name and account number are required."
        });
    }

    if (!/^\d{10}$/.test(String(account_number))) {
        return res.status(400).json({
            success: false,
            message: "Account number must contain exactly 10 digits."
        });
    }

    let client;
    let transactionStarted = false;

    try {
        client = await getPool().connect();

        await client.query("BEGIN");
        transactionStarted = true;

        const application = await client.query(
            `SELECT *
             FROM loan_applications
             WHERE id = $1
             FOR UPDATE`,
            [applicationId]
        );

        if (!application.rowCount) {
            const error = new Error("Loan application not found.");
            error.statusCode = 404;
            throw error;
        }

        const loanApplication = application.rows[0];

        if (loanApplication.status !== "approved") {
            const error = new Error(
                "Only approved applications can be disbursed."
            );
            error.statusCode = 400;
            throw error;
        }

        if (
            loanApplication.approved_amount == null ||
            loanApplication.approved_interest_rate == null ||
            !loanApplication.approved_due_date
        ) {
            const error = new Error(
                "Approved loan terms must be completed first."
            );
            error.statusCode = 400;
            throw error;
        }

        const verification = await client.query(
            `SELECT verification_status
             FROM customer_profiles
             WHERE user_id = $1`,
            [loanApplication.customer_id]
        );

        if (
            !verification.rowCount ||
            verification.rows[0].verification_status !== "verified"
        ) {
            const error = new Error(
                "Customer verification is required."
            );
            error.statusCode = 403;
            throw error;
        }

        const existing = await client.query(
            `SELECT id
             FROM disbursements
             WHERE application_id = $1`,
            [applicationId]
        );

        if (existing.rowCount) {
            const error = new Error(
                "A disbursement record already exists for this application."
            );
            error.statusCode = 409;
            throw error;
        }

        const result = await client.query(
            `INSERT INTO disbursements (
                application_id,
                amount,
                bank_name,
                account_name,
                account_number,
                status,
                processed_by
            )
            VALUES ($1, $2, $3, $4, $5, 'pending', $6)
            RETURNING *`,
            [
                applicationId,
                loanApplication.approved_amount,
                bank_name,
                account_name,
                account_number,
                req.user.id
            ]
        );

        await client.query("COMMIT");
        transactionStarted = false;

        res.status(201).json({
            success: true,
            message: "Disbursement record created successfully.",
            disbursement: result.rows[0]
        });

    } catch (error) {
        if (transactionStarted && client) {
            try {
                await client.query("ROLLBACK");
            } catch (rollbackError) {
                console.error("Disbursement rollback failed:", rollbackError.message);
            }
        }

        if (error.code === "23505") {
            return res.status(409).json({
                success: false,
                message: "A disbursement record already exists."
            });
        }

        if (error.statusCode) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message
            });
        }

        next(error);

    } finally {
        if (client) client.release();
    }
};


// INITIATE DISBURSEMENT
const initiateDisbursement = async (req, res, next) => {
    const { id } = req.params;

    try {
        const result = await getPool().query(
            `UPDATE disbursements
             SET status = 'processing',
                 initiated_at = NOW()
             WHERE id = $1
               AND status = 'pending'
             RETURNING *`,
            [id]
        );

        if (!result.rowCount) {
            return res.status(400).json({
                success: false,
                message: "Disbursement not found or cannot be initiated."
            });
        }

        res.json({
            success: true,
            message: "Disbursement marked as processing.",
            disbursement: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
};


// CONFIRM SUCCESSFUL DISBURSEMENT
const confirmDisbursement = async (req, res, next) => {
    const { id } = req.params;
    const { transaction_reference } = req.body;

    if (
        !transaction_reference ||
        !String(transaction_reference).trim()
    ) {
        return res.status(400).json({
            success: false,
            message: "A valid transaction reference is required."
        });
    }

    const reference = String(transaction_reference).trim();

    let client;
    let transactionStarted = false;

    try {
        client = await getPool().connect();

        await client.query("BEGIN");
        transactionStarted = true;

        const result = await client.query(
            `SELECT
                d.*,
                a.customer_id,
                a.approved_interest_rate,
                a.approved_due_date,
                a.approved_amount,
                a.status AS application_status
            FROM disbursements d
            JOIN loan_applications a
                ON a.id = d.application_id
            WHERE d.id = $1
            FOR UPDATE OF d, a`,
            [id]
        );

        if (!result.rowCount) {
            const error = new Error("Disbursement not found.");
            error.statusCode = 404;
            throw error;
        }

        const disbursement = result.rows[0];

        if (disbursement.status !== "processing") {
            const error = new Error(
                "Only processing disbursements can be confirmed."
            );
            error.statusCode = 400;
            throw error;
        }

        if (disbursement.application_status !== "approved") {
            const error = new Error(
                "The associated application is not approved."
            );
            error.statusCode = 400;
            throw error;
        }

        if (
            disbursement.approved_interest_rate == null ||
            !disbursement.approved_due_date
        ) {
            const error = new Error(
                "Approved loan terms are missing."
            );
            error.statusCode = 400;
            throw error;
        }

        // Ensure the amount still matches the approved amount.
        if (
            String(disbursement.amount) !==
            String(disbursement.approved_amount)
        ) {
            const error = new Error(
                "Disbursement amount does not match the approved loan amount."
            );
            error.statusCode = 400;
            throw error;
        }

        // Prevent duplicate references.
        const duplicate = await client.query(
            `SELECT id
             FROM disbursements
             WHERE transaction_reference = $1
               AND id <> $2`,
            [reference, id]
        );

        if (duplicate.rowCount) {
            const error = new Error(
                "This transaction reference has already been used."
            );
            error.statusCode = 409;
            throw error;
        }

        // Prevent duplicate loan creation.
        const existingLoan = await client.query(
            `SELECT id
             FROM loans
             WHERE application_id = $1`,
            [disbursement.application_id]
        );

        if (existingLoan.rowCount) {
            const error = new Error(
                "A loan already exists for this application."
            );
            error.statusCode = 409;
            throw error;
        }

        // Recheck customer verification.
        const verification = await client.query(
            `SELECT verification_status
             FROM customer_profiles
             WHERE user_id = $1`,
            [disbursement.customer_id]
        );

        if (
            !verification.rowCount ||
            verification.rows[0].verification_status !== "verified"
        ) {
            const error = new Error(
                "Customer verification is no longer valid."
            );
            error.statusCode = 403;
            throw error;
        }

        // Mark disbursement successful.
        const confirmed = await client.query(
            `UPDATE disbursements
             SET status = 'successful',
                 transaction_reference = $1,
                 confirmed_at = NOW(),
                 processed_by = $2,
                 updated_at = NOW()
             WHERE id = $3
             RETURNING *`,
            [
                reference,
                req.user.id,
                id
            ]
        );

        // Create the active loan.
        const loanNumber = generateLoanNumber();

        const loan = await client.query(
            `INSERT INTO loans (
                loan_number,
                application_id,
                customer_id,
                disbursement_id,
                principal,
                amount_paid,
                outstanding_balance,
                interest_rate,
                due_date,
                status,
                activated_at
            )
            VALUES (
                $1, $2, $3, $4, $5, 0, $5, $6, $7, 'active', NOW()
            )
            RETURNING *`,
            [
                loanNumber,
                disbursement.application_id,
                disbursement.customer_id,
                id,
                disbursement.amount,
                disbursement.approved_interest_rate,
                disbursement.approved_due_date
            ]
        );

        const activeLoan = loan.rows[0];
        const successfulDisbursement = confirmed.rows[0];

        // Create balanced financial ledger entries.
        await recordBalancedTransaction(client, {
            entryType: "loan_disbursement",
            loanId: activeLoan.id,
            customerId: disbursement.customer_id,
            sourceType: "disbursement",
            sourceId: id,
            reference,
            description: `Loan disbursement for ${activeLoan.loan_number}`,
            createdBy: req.user.id,
            amount: disbursement.amount
        });

        // Record audit activity.
        await createAuditLog(client, {
            userId: req.user.id,
            action: "loan_disbursement_confirmed",
            entityType: "disbursement",
            entityId: id,
            description: `Disbursement confirmed and loan ${activeLoan.loan_number} activated.`,
            oldValues: {
                disbursement_status: "processing"
            },
            newValues: {
                disbursement_status: "successful",
                loan_id: activeLoan.id,
                loan_number: activeLoan.loan_number,
                amount: disbursement.amount,
                transaction_reference: reference
            },
            ipAddress: req.ip
        });

        // Notify the customer.
        await createNotification(
            disbursement.customer_id,
            "Loan Successfully Disbursed",
            `Your loan of ₦${Number(disbursement.amount).toLocaleString("en-NG")} has been successfully disbursed. Your loan account number is ${activeLoan.loan_number}.`,
            "loan_disbursement",
            activeLoan.id,
            client
        );

        // Commit all operations together.
        await client.query("COMMIT");
        transactionStarted = false;

        res.json({
            success: true,
            message: "Disbursement confirmed, loan activated and financial records created successfully.",
            disbursement: successfulDisbursement,
            loan: activeLoan
        });

    } catch (error) {
        if (transactionStarted && client) {
            try {
                await client.query("ROLLBACK");
            } catch (rollbackError) {
                console.error("Disbursement rollback failed:", rollbackError.message);
            }
        }

        if (error.code === "23505") {
            return res.status(409).json({
                success: false,
                message: "A duplicate transaction reference, ledger entry or loan record was detected."
            });
        }

        if (error.statusCode) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message
            });
        }

        next(error);

    } finally {
        if (client) client.release();
    }
};


// MARK DISBURSEMENT AS FAILED
const failDisbursement = async (req, res, next) => {
    const { id } = req.params;
    const { failure_reason } = req.body;

    if (!failure_reason || !String(failure_reason).trim()) {
        return res.status(400).json({
            success: false,
            message: "A failure reason is required."
        });
    }

    try {
        const result = await getPool().query(
            `UPDATE disbursements
             SET status = 'failed',
                 failure_reason = $1,
                 updated_at = NOW()
             WHERE id = $2
               AND status IN ('pending', 'processing')
             RETURNING *`,
            [
                String(failure_reason).trim(),
                id
            ]
        );

        if (!result.rowCount) {
            return res.status(400).json({
                success: false,
                message: "Disbursement not found or cannot be marked as failed."
            });
        }

        res.json({
            success: true,
            message: "Disbursement marked as failed.",
            disbursement: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    getDisbursements,
    createDisbursement,
    initiateDisbursement,
    confirmDisbursement,
    failDisbursement
};

const { getPool } = require("../config/db");

const cloudinary = require("../config/cloudinary");

const {
    recordBalancedTransaction
} = require("../services/ledgerService");

const {
    createNotification,
    notifyRole
} = require("../services/notificationService");

const {
    createAuditLog
} = require("../services/auditLogService");


const uploadToCloudinary = (file) => {
    return new Promise((resolve, reject) => {
        const isPdf = file.mimetype === "application/pdf";

        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: "moregains/repayment-receipts",
                resource_type: isPdf ? "raw" : "image",
                allowed_formats: [
                    "jpg",
                    "jpeg",
                    "png",
                    "webp",
                    "pdf"
                ],
                use_filename: false,
                unique_filename: true
            },
            (error, result) => {
                if (error) return reject(error);

                resolve(result);
            }
        );

        uploadStream.end(file.buffer);
    });
};


// SUBMIT REPAYMENT
const submitRepayment = async (req, res, next) => {
    const {
        loan_id,
        amount,
        payment_method,
        transaction_reference
    } = req.body;

    const role = req.user.role;

    const repaymentAmount = String(amount ?? "").trim();

    if (
        !loan_id ||
        !/^\d+(\.\d{1,2})?$/.test(repaymentAmount) ||
        Number(repaymentAmount) <= 0
    ) {
        return res.status(400).json({
            success: false,
            message: "A valid loan ID and repayment amount are required."
        });
    }

    if (
        role === "customer" &&
        payment_method !== "bank_transfer"
    ) {
        return res.status(403).json({
            success: false,
            message: "Customers can only submit bank-transfer repayments."
        });
    }

    if (
        role === "agent" &&
        payment_method !== "cash_to_agent"
    ) {
        return res.status(403).json({
            success: false,
            message: "Agents can only submit cash repayments."
        });
    }

    if (!["customer", "agent"].includes(role)) {
        return res.status(403).json({
            success: false,
            message: "You are not permitted to submit repayments."
        });
    }

    if (!req.file) {
        return res.status(400).json({
            success: false,
            message: "Please upload your payment receipt."
        });
    }

    if (
        payment_method === "bank_transfer" &&
        !String(transaction_reference || "").trim()
    ) {
        return res.status(400).json({
            success: false,
            message: "Bank transaction reference is required."
        });
    }

    const reference = transaction_reference
        ? String(transaction_reference).trim()
        : null;

    let client;
    let transactionStarted = false;
    let uploadedAsset = null;

    try {
        // Upload receipt before opening the database transaction.
        const uploadResult = await uploadToCloudinary(req.file);

        uploadedAsset = uploadResult;

        client = await getPool().connect();

        await client.query("BEGIN");
        transactionStarted = true;

        // Resolve the customer and assigned agent profiles.
        const loanResult = await client.query(
            `SELECT
                l.*,
                cp.user_id AS customer_user_id,
                a.assigned_agent_id,
                ap.user_id AS assigned_agent_user_id
            FROM loans l
            JOIN customer_profiles cp
                ON cp.id = l.customer_id
            JOIN loan_applications a
                ON a.id = l.application_id
            LEFT JOIN agent_profiles ap
                ON ap.id = a.assigned_agent_id
            WHERE l.id = $1
            FOR UPDATE OF l`,
            [loan_id]
        );

        if (!loanResult.rowCount) {
            const error = new Error("Loan not found.");
            error.statusCode = 404;
            throw error;
        }

        const loan = loanResult.rows[0];

        if (!["active", "overdue"].includes(loan.status)) {
            const error = new Error(
                "This loan is not accepting repayments."
            );
            error.statusCode = 400;
            throw error;
        }

        if (Number(loan.outstanding_balance) <= 0) {
            const error = new Error(
                "This loan has already been fully repaid."
            );
            error.statusCode = 400;
            throw error;
        }

        // Verify customer ownership using users.id.
        if (
            role === "customer" &&
            String(loan.customer_user_id) !== String(req.user.id)
        ) {
            const error = new Error(
                "You cannot submit repayment for another customer's loan."
            );
            error.statusCode = 403;
            throw error;
        }

        // Verify agent assignment using agent_profiles.id.
        if (role === "agent") {
            const agentResult = await client.query(
                `SELECT id
                 FROM agent_profiles
                 WHERE user_id = $1`,
                [req.user.id]
            );

            if (
                !agentResult.rowCount ||
                String(loan.assigned_agent_id) !==
                    String(agentResult.rows[0].id)
            ) {
                const error = new Error(
                    "This customer is not assigned to you."
                );
                error.statusCode = 403;
                throw error;
            }
        }

        const amountCheck = await client.query(
            `SELECT $1::NUMERIC <= $2::NUMERIC AS valid`,
            [
                repaymentAmount,
                loan.outstanding_balance
            ]
        );

        if (!amountCheck.rows[0].valid) {
            const error = new Error(
                "Repayment cannot exceed the outstanding loan balance."
            );
            error.statusCode = 400;
            throw error;
        }

        if (reference) {
            const duplicate = await client.query(
                `SELECT id
                 FROM repayments
                 WHERE transaction_reference = $1`,
                [reference]
            );

            if (duplicate.rowCount) {
                const error = new Error(
                    "This transaction reference has already been submitted."
                );
                error.statusCode = 409;
                throw error;
            }
        }

        const assignedAgentId =
            payment_method === "cash_to_agent"
                ? loan.assigned_agent_id
                : null;

        const result = await client.query(
            `INSERT INTO repayments (
                loan_id,
                customer_id,
                amount,
                payment_method,
                submitted_by,
                assigned_agent_id,
                receipt_url,
                transaction_reference,
                status,
                submitted_at,
                confirmation_deadline
            )
            VALUES (
                $1, $2, $3, $4, $5, $6, $7, $8,
                'pending',
                NOW(),
                NOW() + INTERVAL '24 hours'
            )
            RETURNING *`,
            [
                loan.id,
                loan.customer_id,
                repaymentAmount,
                payment_method,
                req.user.id,
                assignedAgentId,
                uploadResult.secure_url,
                reference
            ]
        );

        const repayment = result.rows[0];

        await notifyRole(
            "finance_admin",
            "New Repayment Submitted",
            `A repayment of ₦${repaymentAmount} has been submitted and requires confirmation.`,
            "repayment",
            repayment.id,
            client
        );

        await notifyRole(
            "super_admin",
            "New Repayment Submitted",
            `A repayment of ₦${repaymentAmount} has been submitted and requires confirmation.`,
            "repayment",
            repayment.id,
            client
        );

        await createAuditLog(client, {
            userId: req.user.id,
            action: "repayment_submitted",
            entityType: "repayment",
            entityId: repayment.id,
            description: "A repayment was submitted for administrative confirmation.",
            oldValues: null,
            newValues: {
                loan_id: loan.id,
                amount: repaymentAmount,
                payment_method,
                status: "pending",
                transaction_reference: reference
            },
            ipAddress: req.ip
        });

        await client.query("COMMIT");
        transactionStarted = false;

        res.status(201).json({
            success: true,
            message: "Repayment submitted successfully. Awaiting confirmation.",
            repayment
        });

    } catch (error) {
        if (transactionStarted && client) {
            try {
                await client.query("ROLLBACK");
            } catch (rollbackError) {
                console.error(
                    "Repayment rollback failed:",
                    rollbackError.message
                );
            }
        }

        // Remove uploaded receipt if database submission failed.
        if (uploadedAsset?.public_id) {
            try {
                await cloudinary.uploader.destroy(
                    uploadedAsset.public_id,
                    {
                        resource_type:
                            uploadedAsset.resource_type || "image"
                    }
                );
            } catch (cleanupError) {
                console.error(
                    "Cloudinary cleanup failed:",
                    cleanupError.message
                );
            }
        }

        if (error.code === "23505") {
            return res.status(409).json({
                success: false,
                message: "Duplicate repayment reference detected."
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


// CUSTOMER REPAYMENT HISTORY
const getMyRepayments = async (req, res, next) => {
    try {
        const result = await getPool().query(
            `SELECT
                r.*,
                l.loan_number,
                l.outstanding_balance
            FROM repayments r
            JOIN loans l
                ON l.id = r.loan_id
            JOIN customer_profiles cp
                ON cp.id = r.customer_id
            WHERE cp.user_id = $1
            ORDER BY r.submitted_at DESC`,
            [req.user.id]
        );

        res.json({
            success: true,
            count: result.rowCount,
            repayments: result.rows
        });

    } catch (error) {
        next(error);
    }
};


// CUSTOMER REPAYMENT DETAILS
const getMyRepaymentDetails = async (req, res, next) => {
    try {
        const result = await getPool().query(
            `SELECT
                r.*,
                l.loan_number,
                l.outstanding_balance
            FROM repayments r
            JOIN loans l
                ON l.id = r.loan_id
            JOIN customer_profiles cp
                ON cp.id = r.customer_id
            WHERE r.id = $1
              AND cp.user_id = $2`,
            [req.params.id, req.user.id]
        );

        if (!result.rowCount) {
            return res.status(404).json({
                success: false,
                message: "Repayment not found."
            });
        }

        res.json({
            success: true,
            repayment: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
};


// AGENT REPAYMENT HISTORY
const getMyAgentRepayments = async (req, res, next) => {
    try {
        const result = await getPool().query(
            `SELECT
                r.*,
                l.loan_number,
                u.full_name AS customer_name,
                u.phone AS customer_phone
            FROM repayments r
            JOIN loans l
                ON l.id = r.loan_id
            JOIN customer_profiles cp
                ON cp.id = r.customer_id
            JOIN users u
                ON u.id = cp.user_id
            WHERE r.submitted_by = $1
            ORDER BY r.submitted_at DESC`,
            [req.user.id]
        );

        res.json({
            success: true,
            count: result.rowCount,
            repayments: result.rows
        });

    } catch (error) {
        next(error);
    }
};


// ADMIN REPAYMENT LIST
const getAllRepayments = async (req, res, next) => {
    try {
        const result = await getPool().query(
            `SELECT
                r.*,
                l.loan_number,
                l.outstanding_balance,
                u.full_name AS customer_name,
                u.email AS customer_email,
                u.phone AS customer_phone,
                submitter.full_name AS submitted_by_name,
                CASE
                    WHEN r.status = 'pending'
                    AND r.confirmation_deadline < NOW()
                    THEN TRUE
                    ELSE FALSE
                END AS confirmation_overdue
            FROM repayments r
            JOIN loans l
                ON l.id = r.loan_id
            JOIN customer_profiles cp
                ON cp.id = r.customer_id
            JOIN users u
                ON u.id = cp.user_id
            LEFT JOIN users submitter
                ON submitter.id = r.submitted_by
            ORDER BY
                CASE WHEN r.status = 'pending' THEN 0 ELSE 1 END,
                r.submitted_at ASC`
        );

        res.json({
            success: true,
            count: result.rowCount,
            repayments: result.rows
        });

    } catch (error) {
        next(error);
    }
};


// CONFIRM REPAYMENT
const confirmRepayment = async (req, res, next) => {
    const { id } = req.params;

    let client;
    let transactionStarted = false;

    try {
        client = await getPool().connect();

        await client.query("BEGIN");
        transactionStarted = true;

        const repaymentResult = await client.query(
            `SELECT
                r.*,
                cp.user_id AS customer_user_id
             FROM repayments r
             JOIN customer_profiles cp
                ON cp.id = r.customer_id
             WHERE r.id = $1
             FOR UPDATE OF r`,
            [id]
        );

        if (!repaymentResult.rowCount) {
            const error = new Error("Repayment not found.");
            error.statusCode = 404;
            throw error;
        }

        const repayment = repaymentResult.rows[0];

        if (repayment.status !== "pending") {
            const error = new Error(
                "This repayment has already been processed."
            );
            error.statusCode = 400;
            throw error;
        }

        const loanResult = await client.query(
            `SELECT *
             FROM loans
             WHERE id = $1
             FOR UPDATE`,
            [repayment.loan_id]
        );

        if (!loanResult.rowCount) {
            const error = new Error("Associated loan not found.");
            error.statusCode = 404;
            throw error;
        }

        const loan = loanResult.rows[0];

        if (!["active", "overdue"].includes(loan.status)) {
            const error = new Error(
                "Repayment cannot be applied to this loan."
            );
            error.statusCode = 400;
            throw error;
        }

        if (
            String(repayment.customer_id) !==
            String(loan.customer_id)
        ) {
            const error = new Error(
                "Repayment customer does not match the loan owner."
            );
            error.statusCode = 400;
            throw error;
        }

        const updatedLoan = await client.query(
            `UPDATE loans
             SET
                amount_paid = amount_paid + $1::NUMERIC,
                outstanding_balance = outstanding_balance - $1::NUMERIC,
                status = CASE
                    WHEN outstanding_balance - $1::NUMERIC <= 0
                    THEN 'completed'
                    ELSE status
                END
             WHERE id = $2
               AND outstanding_balance >= $1::NUMERIC
             RETURNING *`,
            [
                repayment.amount,
                loan.id
            ]
        );

        if (!updatedLoan.rowCount) {
            const error = new Error(
                "Repayment exceeds the remaining loan balance."
            );
            error.statusCode = 400;
            throw error;
        }

        const newLoan = updatedLoan.rows[0];

        const confirmed = await client.query(
            `UPDATE repayments
             SET status = 'confirmed',
                 confirmed_by = $1,
                 confirmed_at = NOW()
             WHERE id = $2
             RETURNING *`,
            [
                req.user.id,
                id
            ]
        );

        const confirmedRepayment = confirmed.rows[0];

        await recordBalancedTransaction(client, {
            entryType: "loan_repayment",
            loanId: loan.id,

            // financial_ledger.customer_id references users.id.
            customerId: repayment.customer_user_id,

            sourceType: "repayment",
            sourceId: repayment.id,
            reference: repayment.transaction_reference,
            description: `Confirmed repayment for loan ${loan.loan_number || loan.id}`,
            createdBy: req.user.id,
            amount: repayment.amount
        });

        await createAuditLog(client, {
            userId: req.user.id,
            action: "repayment_confirmed",
            entityType: "repayment",
            entityId: repayment.id,
            description: "Repayment confirmed and loan balance updated.",
            oldValues: {
                repayment_status: "pending",
                outstanding_balance: loan.outstanding_balance,
                amount_paid: loan.amount_paid
            },
            newValues: {
                repayment_status: "confirmed",
                outstanding_balance: newLoan.outstanding_balance,
                amount_paid: newLoan.amount_paid,
                loan_status: newLoan.status
            },
            ipAddress: req.ip
        });

        // notifications.user_id references users.id.
        await createNotification(
            repayment.customer_user_id,
            "Repayment Confirmed",
            `Your repayment of ₦${Number(repayment.amount).toLocaleString("en-NG")} has been confirmed successfully.`,
            "repayment",
            repayment.id,
            client
        );

        await client.query("COMMIT");
        transactionStarted = false;

        res.json({
            success: true,
            message: "Repayment confirmed and financial records updated.",
            repayment: confirmedRepayment,
            loan_balance: {
                amount_paid: newLoan.amount_paid,
                outstanding_balance: newLoan.outstanding_balance,
                status: newLoan.status
            }
        });

    } catch (error) {
        if (transactionStarted && client) {
            try {
                await client.query("ROLLBACK");
            } catch (rollbackError) {
                console.error(
                    "Repayment confirmation rollback failed:",
                    rollbackError.message
                );
            }
        }

        if (error.code === "23505") {
            return res.status(409).json({
                success: false,
                message: "This repayment has already been recorded in the financial ledger."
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


// REJECT REPAYMENT
const rejectRepayment = async (req, res, next) => {
    const { id } = req.params;
    const { rejection_reason } = req.body;

    if (!rejection_reason || !String(rejection_reason).trim()) {
        return res.status(400).json({
            success: false,
            message: "A rejection reason is required."
        });
    }

    let client;
    let transactionStarted = false;

    try {
        client = await getPool().connect();

        await client.query("BEGIN");
        transactionStarted = true;

        const repaymentResult = await client.query(
            `SELECT
                r.*,
                cp.user_id AS customer_user_id
             FROM repayments r
             JOIN customer_profiles cp
                ON cp.id = r.customer_id
             WHERE r.id = $1
             FOR UPDATE OF r`,
            [id]
        );

        if (!repaymentResult.rowCount) {
            const error = new Error("Repayment not found.");
            error.statusCode = 404;
            throw error;
        }

        const repayment = repaymentResult.rows[0];

        if (repayment.status !== "pending") {
            const error = new Error(
                "This repayment has already been processed."
            );
            error.statusCode = 400;
            throw error;
        }

        const reason = String(rejection_reason).trim();

        const result = await client.query(
            `UPDATE repayments
             SET status = 'rejected',
                 confirmed_by = $1,
                 confirmed_at = NOW(),
                 rejection_reason = $2
             WHERE id = $3
             RETURNING *`,
            [
                req.user.id,
                reason,
                id
            ]
        );

        const rejectedRepayment = result.rows[0];

        await createAuditLog(client, {
            userId: req.user.id,
            action: "repayment_rejected",
            entityType: "repayment",
            entityId: id,
            description: "A repayment submission was rejected.",
            oldValues: {
                status: "pending"
            },
            newValues: {
                status: "rejected",
                rejection_reason: reason
            },
            ipAddress: req.ip
        });

        await createNotification(
            repayment.customer_user_id,
            "Repayment Rejected",
            `Your repayment submission was rejected. Reason: ${reason}`,
            "repayment",
            id,
            client
        );

        await client.query("COMMIT");
        transactionStarted = false;

        res.json({
            success: true,
            message: "Repayment rejected.",
            repayment: rejectedRepayment
        });

    } catch (error) {
        if (transactionStarted && client) {
            try {
                await client.query("ROLLBACK");
            } catch (rollbackError) {
                console.error(
                    "Repayment rejection rollback failed:",
                    rollbackError.message
                );
            }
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


module.exports = {
    submitRepayment,
    getMyRepayments,
    getMyRepaymentDetails,
    getMyAgentRepayments,
    getAllRepayments,
    confirmRepayment,
    rejectRepayment
};

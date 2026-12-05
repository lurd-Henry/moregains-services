const { randomUUID } = require("crypto");

async function recordBalancedTransaction(client, data) {
    const {
        entryType,
        loanId,
        customerId,
        sourceType,
        sourceId,
        reference,
        description,
        createdBy,
        amount
    } = data;

    const transactionAmount = Number(amount);

    if (
        !Number.isFinite(transactionAmount) ||
        transactionAmount <= 0
    ) {
        throw new Error("Invalid ledger transaction amount.");
    }

    if (!entryType || !sourceType || !sourceId) {
        throw new Error("Missing ledger transaction information.");
    }

    const transactionGroupId = randomUUID();

    let entries;

    if (entryType === "loan_disbursement") {
        entries = [
            {
                accountCode: "LOANS_RECEIVABLE",
                accountName: "Loans Receivable",
                debit: transactionAmount,
                credit: 0
            },
            {
                accountCode: "BANK_CASH",
                accountName: "Bank and Cash",
                debit: 0,
                credit: transactionAmount
            }
        ];
    } else if (entryType === "loan_repayment") {
        entries = [
            {
                accountCode: "BANK_CASH",
                accountName: "Bank and Cash",
                debit: transactionAmount,
                credit: 0
            },
            {
                accountCode: "LOANS_RECEIVABLE",
                accountName: "Loans Receivable",
                debit: 0,
                credit: transactionAmount
            }
        ];
    } else {
        throw new Error("Unsupported ledger transaction type.");
    }

    const totalDebit = entries.reduce(
        (sum, entry) => sum + entry.debit,
        0
    );

    const totalCredit = entries.reduce(
        (sum, entry) => sum + entry.credit,
        0
    );

    if (totalDebit !== totalCredit) {
        throw new Error("Ledger transaction is not balanced.");
    }

    for (const entry of entries) {
        await client.query(
            `INSERT INTO financial_ledger (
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
                created_by
            )
            VALUES (
                $1, $2, $3, $4, $5, $6,
                $7, $8, $9, $10, $11, $12, $13
            )`,
            [
                transactionGroupId,
                entry.accountCode,
                entry.accountName,
                entryType,
                entry.debit,
                entry.credit,
                loanId,
                customerId,
                sourceType,
                sourceId,
                reference || null,
                description || null,
                createdBy || null
            ]
        );
    }

    return {
        transactionGroupId,
        debit: totalDebit,
        credit: totalCredit
    };
}

module.exports = {
    recordBalancedTransaction
};

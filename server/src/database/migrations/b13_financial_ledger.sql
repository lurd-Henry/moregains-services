CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS financial_ledger (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    transaction_group_id UUID NOT NULL,

    account_code VARCHAR(50) NOT NULL,
    account_name VARCHAR(100) NOT NULL,

    entry_type VARCHAR(30) NOT NULL
        CHECK (entry_type IN (
            'loan_disbursement',
            'loan_repayment'
        )),

    debit NUMERIC(14, 2) NOT NULL DEFAULT 0,
    credit NUMERIC(14, 2) NOT NULL DEFAULT 0,

    loan_id UUID REFERENCES loans(id),
    customer_id UUID REFERENCES users(id),

    source_type VARCHAR(30) NOT NULL,
    source_id UUID NOT NULL,

    transaction_reference VARCHAR(150),

    description TEXT,

    created_by UUID REFERENCES users(id),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT valid_ledger_amount CHECK (
        debit >= 0 AND credit >= 0
        AND (
            (debit > 0 AND credit = 0)
            OR
            (credit > 0 AND debit = 0)
        )
    )
);

CREATE INDEX IF NOT EXISTS idx_ledger_group
ON financial_ledger(transaction_group_id);

CREATE INDEX IF NOT EXISTS idx_ledger_loan
ON financial_ledger(loan_id);

CREATE INDEX IF NOT EXISTS idx_ledger_customer
ON financial_ledger(customer_id);

CREATE INDEX IF NOT EXISTS idx_ledger_created
ON financial_ledger(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_ledger_source
ON financial_ledger(source_type, source_id);

CREATE UNIQUE INDEX IF NOT EXISTS idx_ledger_unique_source_account
ON financial_ledger(source_type, source_id, account_code);

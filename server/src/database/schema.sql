-- ==========================================
-- MOREGAINS SERVICES
-- INITIAL DATABASE SCHEMA
-- ==========================================

-- ==========================================
-- 1. USERS
-- ==========================================

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(30) UNIQUE,

    password_hash TEXT NOT NULL,

    role VARCHAR(30) NOT NULL CHECK (
        role IN (
            'customer',
            'agent',
            'super_admin',
            'operations_admin',
            'finance_admin'
        )
    ),

    status VARCHAR(30) NOT NULL DEFAULT 'active' CHECK (
        status IN (
            'active',
            'pending',
            'suspended',
            'deactivated'
        )
    ),

    email_verified BOOLEAN DEFAULT FALSE,

    last_login TIMESTAMPTZ,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);


-- ==========================================
-- 2. DISTRICTS
-- ==========================================

CREATE TABLE districts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name VARCHAR(120) NOT NULL,
    state VARCHAR(120) DEFAULT 'Lagos',
    country VARCHAR(100) DEFAULT 'Nigeria',

    description TEXT,

    status VARCHAR(30) DEFAULT 'active' CHECK (
        status IN ('active', 'inactive')
    ),

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(name, state, country)
);


-- ==========================================
-- 3. CUSTOMER PROFILES
-- ==========================================

CREATE TABLE customer_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL UNIQUE
        REFERENCES users(id) ON DELETE CASCADE,

    district_id UUID
        REFERENCES districts(id) ON DELETE SET NULL,

    date_of_birth DATE,
    gender VARCHAR(30),

    residential_address TEXT,

    occupation VARCHAR(120),

    verification_status VARCHAR(30) DEFAULT 'not_started' CHECK (
        verification_status IN (
            'not_started',
            'pending',
            'requires_attention',
            'verified',
            'rejected'
        )
    ),

    profile_completion INTEGER DEFAULT 0 CHECK (
        profile_completion BETWEEN 0 AND 100
    ),

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);


-- ==========================================
-- 4. BUSINESS PROFILES
-- ==========================================

CREATE TABLE business_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    customer_id UUID NOT NULL UNIQUE
        REFERENCES customer_profiles(id) ON DELETE CASCADE,

    business_name VARCHAR(180) NOT NULL,

    business_type VARCHAR(120),

    business_address TEXT,

    business_description TEXT,

    years_in_operation INTEGER,

    estimated_monthly_income NUMERIC(15,2),

    business_image TEXT,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);


-- ==========================================
-- 5. AGENT PROFILES
-- ==========================================

CREATE TABLE agent_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL UNIQUE
        REFERENCES users(id) ON DELETE CASCADE,

    agent_code VARCHAR(50) UNIQUE NOT NULL,

    phone VARCHAR(30),

    residential_address TEXT,

    employment_date DATE,

    status VARCHAR(30) DEFAULT 'pending' CHECK (
        status IN (
            'pending',
            'active',
            'suspended',
            'terminated'
        )
    ),

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);


-- ==========================================
-- 6. ADMIN PROFILES
-- ==========================================

CREATE TABLE admin_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL UNIQUE
        REFERENCES users(id) ON DELETE CASCADE,

    department VARCHAR(120),

    job_title VARCHAR(120),

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);


-- ==========================================
-- 7. AGENT DISTRICT ASSIGNMENTS
-- ==========================================

CREATE TABLE agent_district_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    agent_id UUID NOT NULL
        REFERENCES agent_profiles(id) ON DELETE CASCADE,

    district_id UUID NOT NULL
        REFERENCES districts(id) ON DELETE CASCADE,

    assigned_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(agent_id, district_id)
);


-- ==========================================
-- 8. VERIFICATIONS
-- ==========================================

CREATE TABLE verifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    customer_id UUID NOT NULL
        REFERENCES customer_profiles(id) ON DELETE CASCADE,

    assigned_agent_id UUID
        REFERENCES agent_profiles(id) ON DELETE SET NULL,

    reviewed_by UUID
        REFERENCES users(id) ON DELETE SET NULL,

    status VARCHAR(30) DEFAULT 'pending' CHECK (
        status IN (
            'pending',
            'in_progress',
            'requires_attention',
            'verified',
            'rejected'
        )
    ),

    identity_check VARCHAR(30) DEFAULT 'pending',
    address_check VARCHAR(30) DEFAULT 'pending',
    business_check VARCHAR(30) DEFAULT 'pending',

    observations TEXT,
    rejection_reason TEXT,

    submitted_at TIMESTAMPTZ DEFAULT NOW(),
    reviewed_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);


-- ==========================================
-- 9. LOAN APPLICATIONS
-- ==========================================

CREATE TABLE loan_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    application_number VARCHAR(50) NOT NULL UNIQUE,

    customer_id UUID NOT NULL
        REFERENCES customer_profiles(id),

    district_id UUID
        REFERENCES districts(id) ON DELETE SET NULL,

    assigned_agent_id UUID
        REFERENCES agent_profiles(id) ON DELETE SET NULL,

    requested_amount NUMERIC(15,2) NOT NULL CHECK (
        requested_amount > 0
    ),

    requested_duration INTEGER NOT NULL CHECK (
        requested_duration > 0
    ),

    loan_purpose TEXT,

    status VARCHAR(35) DEFAULT 'submitted' CHECK (
        status IN (
            'submitted',
            'under_review',
            'additional_information',
            'reverification_required',
            'approved',
            'rejected',
            'cancelled'
        )
    ),

    approved_amount NUMERIC(15,2),

    approved_duration INTEGER,

    decision_reason TEXT,

    reviewed_by UUID
        REFERENCES users(id) ON DELETE SET NULL,

    submitted_at TIMESTAMPTZ DEFAULT NOW(),
    decision_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    CHECK (
        approved_amount IS NULL OR approved_amount > 0
    )
);


-- ==========================================
-- 10. FIELD VISITS
-- ==========================================

CREATE TABLE field_visits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    application_id UUID
        REFERENCES loan_applications(id) ON DELETE SET NULL,

    customer_id UUID NOT NULL
        REFERENCES customer_profiles(id),

    agent_id UUID NOT NULL
        REFERENCES agent_profiles(id),

    visit_date TIMESTAMPTZ,

    location TEXT,

    findings TEXT,

    status VARCHAR(30) DEFAULT 'scheduled' CHECK (
        status IN (
            'scheduled',
            'completed',
            'cancelled'
        )
    ),

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);


-- ==========================================
-- 11. CREDIT ASSESSMENTS
-- ==========================================

CREATE TABLE credit_assessments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    application_id UUID NOT NULL
        REFERENCES loan_applications(id) ON DELETE CASCADE,

    agent_id UUID
        REFERENCES agent_profiles(id) ON DELETE SET NULL,

    monthly_income NUMERIC(15,2),
    monthly_expenses NUMERIC(15,2),

    estimated_repayment_capacity NUMERIC(15,2),

    recommendation VARCHAR(30) CHECK (
        recommendation IN (
            'recommended',
            'not_recommended',
            'needs_review'
        )
    ),

    assessment_notes TEXT,

    created_at TIMESTAMPTZ DEFAULT NOW()
);


-- ==========================================
-- 12. LOANS
-- ==========================================

CREATE TABLE loans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    loan_number VARCHAR(50) NOT NULL UNIQUE,

    application_id UUID NOT NULL UNIQUE
        REFERENCES loan_applications(id),

    customer_id UUID NOT NULL
        REFERENCES customer_profiles(id),

    disbursement_id UUID UNIQUE,

    principal_amount NUMERIC(15,2) NOT NULL CHECK (
        principal_amount > 0
    ),

    amount_paid NUMERIC(15,2) DEFAULT 0 CHECK (
        amount_paid >= 0
    ),

    outstanding_balance NUMERIC(15,2) NOT NULL CHECK (
        outstanding_balance >= 0
    ),

    interest_rate NUMERIC(8,4) DEFAULT 0,

    repayment_due_date DATE,

    status VARCHAR(30) DEFAULT 'active' CHECK (
        status IN (
            'active',
            'overdue',
            'completed',
            'defaulted'
        )
    ),

    activated_at TIMESTAMPTZ DEFAULT NOW(),

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);


-- ==========================================
-- 13. DISBURSEMENTS
-- ==========================================

CREATE TABLE disbursements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    application_id UUID NOT NULL UNIQUE
        REFERENCES loan_applications(id),

    amount NUMERIC(15,2) NOT NULL CHECK (
        amount > 0
    ),

    bank_name VARCHAR(120),
    account_name VARCHAR(150),
    account_number VARCHAR(30),

    transaction_reference VARCHAR(150) UNIQUE,

    status VARCHAR(30) DEFAULT 'pending' CHECK (
        status IN (
            'pending',
            'processing',
            'disbursed',
            'failed'
        )
    ),

    processed_by UUID
        REFERENCES users(id) ON DELETE SET NULL,

    confirmed_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);


-- ==========================================
-- 14. LINK DISBURSEMENTS TO LOANS
-- ==========================================

ALTER TABLE loans
ADD CONSTRAINT fk_loan_disbursement
FOREIGN KEY (disbursement_id)
REFERENCES disbursements(id)
ON DELETE RESTRICT;


-- ==========================================
-- 15. REPAYMENTS
-- ==========================================

CREATE TABLE repayments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    loan_id UUID NOT NULL
        REFERENCES loans(id),

    customer_id UUID NOT NULL
        REFERENCES customer_profiles(id),

    amount NUMERIC(15,2) NOT NULL CHECK (
        amount > 0
    ),

    payment_method VARCHAR(30) NOT NULL CHECK (
        payment_method IN (
            'bank_transfer',
            'cash_to_agent'
        )
    ),

    submitted_by UUID NOT NULL
        REFERENCES users(id),

    assigned_agent_id UUID
        REFERENCES agent_profiles(id) ON DELETE SET NULL,

    receipt_url TEXT,

    transaction_reference VARCHAR(150) UNIQUE,

    status VARCHAR(30) DEFAULT 'pending' CHECK (
        status IN (
            'pending',
            'confirmed',
            'rejected'
        )
    ),

    submitted_at TIMESTAMPTZ DEFAULT NOW(),

    confirmation_deadline TIMESTAMPTZ
        DEFAULT (NOW() + INTERVAL '24 hours'),

    confirmed_by UUID
        REFERENCES users(id) ON DELETE SET NULL,

    confirmed_at TIMESTAMPTZ,

    rejection_reason TEXT,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);


-- ==========================================
-- 16. NOTIFICATIONS
-- ==========================================

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,

    title VARCHAR(180) NOT NULL,

    message TEXT NOT NULL,

    type VARCHAR(50),

    related_record_id UUID,

    is_read BOOLEAN DEFAULT FALSE,

    created_at TIMESTAMPTZ DEFAULT NOW()
);


-- ==========================================
-- 17. AUDIT LOGS
-- ==========================================

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID
        REFERENCES users(id) ON DELETE SET NULL,

    action VARCHAR(120) NOT NULL,

    entity_type VARCHAR(100),

    entity_id UUID,

    description TEXT,

    old_values JSONB,

    new_values JSONB,

    ip_address INET,

    created_at TIMESTAMPTZ DEFAULT NOW()
);


-- ==========================================
-- 18. INDEXES
-- ==========================================

CREATE INDEX idx_users_role
ON users(role);

CREATE INDEX idx_users_status
ON users(status);

CREATE INDEX idx_customers_district
ON customer_profiles(district_id);

CREATE INDEX idx_applications_customer
ON loan_applications(customer_id);

CREATE INDEX idx_applications_agent
ON loan_applications(assigned_agent_id);

CREATE INDEX idx_applications_status
ON loan_applications(status);

CREATE INDEX idx_verifications_customer
ON verifications(customer_id);

CREATE INDEX idx_verifications_status
ON verifications(status);

CREATE INDEX idx_loans_customer
ON loans(customer_id);

CREATE INDEX idx_loans_status
ON loans(status);

CREATE INDEX idx_disbursements_status
ON disbursements(status);

CREATE INDEX idx_repayments_loan
ON repayments(loan_id);

CREATE INDEX idx_repayments_status
ON repayments(status);

CREATE INDEX idx_notifications_user
ON notifications(user_id);

CREATE INDEX idx_audit_logs_user
ON audit_logs(user_id);

CREATE INDEX idx_audit_logs_created
ON audit_logs(created_at);


-- ==========================================
-- 19. UPDATED_AT FUNCTION
-- ==========================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;


-- ==========================================
-- 20. UPDATED_AT TRIGGERS
-- ==========================================

DO $$
DECLARE
    table_name TEXT;
BEGIN
    FOREACH table_name IN ARRAY ARRAY[
        'users',
        'districts',
        'customer_profiles',
        'business_profiles',
        'agent_profiles',
        'admin_profiles',
        'verifications',
        'loan_applications',
        'field_visits',
        'loans',
        'disbursements',
        'repayments'
    ]
    LOOP
        EXECUTE format(
            'CREATE TRIGGER set_updated_at
             BEFORE UPDATE ON %I
             FOR EACH ROW
             EXECUTE FUNCTION update_updated_at()',
            table_name
        );
    END LOOP;
END;
$$;

ALTER TABLE verifications
ADD COLUMN IF NOT EXISTS agent_observations TEXT,
ADD COLUMN IF NOT EXISTS agent_recommendation VARCHAR(30),
ADD COLUMN IF NOT EXISTS admin_decision_notes TEXT,
ADD COLUMN IF NOT EXISTS submitted_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_verifications_assigned_agent
ON verifications(assigned_agent_id);

CREATE INDEX IF NOT EXISTS idx_verifications_status
ON verifications(status);

CREATE INDEX IF NOT EXISTS idx_verifications_customer
ON verifications(customer_id);



-- FIELD VISITS

ALTER TABLE field_visits
ADD COLUMN IF NOT EXISTS visit_type VARCHAR(50) DEFAULT 'business_inspection',
ADD COLUMN IF NOT EXISTS visit_address TEXT,
ADD COLUMN IF NOT EXISTS visit_notes TEXT,
ADD COLUMN IF NOT EXISTS scheduled_by UUID REFERENCES users(id),
ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ;

-- CREDIT ASSESSMENTS

ALTER TABLE credit_assessments
ADD COLUMN IF NOT EXISTS monthly_income NUMERIC(14,2),
ADD COLUMN IF NOT EXISTS monthly_expenses NUMERIC(14,2),
ADD COLUMN IF NOT EXISTS existing_debt NUMERIC(14,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS repayment_capacity NUMERIC(14,2),
ADD COLUMN IF NOT EXISTS recommended_amount NUMERIC(14,2),
ADD COLUMN IF NOT EXISTS recommendation_notes TEXT,
ADD COLUMN IF NOT EXISTS assessed_at TIMESTAMPTZ;

-- INDEXES

CREATE INDEX IF NOT EXISTS idx_field_visits_agent
ON field_visits(agent_id);

CREATE INDEX IF NOT EXISTS idx_field_visits_customer
ON field_visits(customer_id);

CREATE INDEX IF NOT EXISTS idx_field_visits_application
ON field_visits(application_id);

CREATE INDEX IF NOT EXISTS idx_credit_assessments_application
ON credit_assessments(application_id);


ALTER TABLE loan_applications
ADD COLUMN IF NOT EXISTS admin_decision_notes TEXT,
ADD COLUMN IF NOT EXISTS reviewed_by UUID REFERENCES users(id),
ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS additional_information_requested TEXT;

CREATE INDEX IF NOT EXISTS idx_loan_applications_customer
ON loan_applications(customer_id);

CREATE INDEX IF NOT EXISTS idx_loan_applications_agent
ON loan_applications(assigned_agent_id);

CREATE INDEX IF NOT EXISTS idx_loan_applications_status
ON loan_applications(status);






-- MIGRATION
-- B11: Loans and Disbursement Migration

-- 1. Store approved loan terms
ALTER TABLE loan_applications
ADD COLUMN IF NOT EXISTS approved_interest_rate NUMERIC(5,2),
ADD COLUMN IF NOT EXISTS approved_due_date DATE;

-- 2. Additional disbursement tracking
ALTER TABLE disbursements
ADD COLUMN IF NOT EXISTS initiated_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS failure_reason TEXT,
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- 3. Additional loan tracking
ALTER TABLE loans
ADD COLUMN IF NOT EXISTS activated_at TIMESTAMPTZ;

-- 4. Ensure disbursement status is valid
ALTER TABLE disbursements
DROP CONSTRAINT IF EXISTS disbursements_status_check;

ALTER TABLE disbursements
ADD CONSTRAINT disbursements_status_check
CHECK (
  status IN (
    'pending',
    'processing',
    'successful',
    'failed',
    'cancelled'
  )
);

-- 5. Ensure loan status is valid
ALTER TABLE loans
DROP CONSTRAINT IF EXISTS loans_status_check;

ALTER TABLE loans
ADD CONSTRAINT loans_status_check
CHECK (
  status IN (
    'pending',
    'active',
    'completed',
    'overdue',
    'defaulted',
    'cancelled'
  )
);

-- 6. Add useful indexes
CREATE INDEX IF NOT EXISTS idx_disbursements_application
ON disbursements(application_id);

CREATE INDEX IF NOT EXISTS idx_disbursements_status
ON disbursements(status);

CREATE INDEX IF NOT EXISTS idx_loans_customer
ON loans(customer_id);

CREATE INDEX IF NOT EXISTS idx_loans_status
ON loans(status);

CREATE INDEX IF NOT EXISTS idx_loans_due_date
ON loans(due_date);

-- =========================================
-- MOREGAINS SUPPORT SYSTEM
-- Migration 018
-- =========================================

CREATE TABLE IF NOT EXISTS support_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    ticket_number VARCHAR(30) UNIQUE NOT NULL,

    customer_id UUID NOT NULL
        REFERENCES users(id) ON DELETE RESTRICT,

    subject VARCHAR(200) NOT NULL,

    category VARCHAR(60) NOT NULL,

    priority VARCHAR(20) NOT NULL DEFAULT 'normal'
        CHECK (
            priority IN ('low', 'normal', 'high', 'urgent')
        ),

    status VARCHAR(30) NOT NULL DEFAULT 'open'
        CHECK (
            status IN (
                'open',
                'in_progress',
                'waiting_for_customer',
                'resolved',
                'closed'
            )
        ),

    assigned_to UUID
        REFERENCES users(id) ON DELETE SET NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    resolved_at TIMESTAMPTZ,

    closed_at TIMESTAMPTZ
);


CREATE TABLE IF NOT EXISTS support_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    ticket_id UUID NOT NULL
        REFERENCES support_tickets(id) ON DELETE CASCADE,

    sender_id UUID NOT NULL
        REFERENCES users(id) ON DELETE RESTRICT,

    message TEXT NOT NULL,

    sender_role VARCHAR(30) NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- =========================================
-- INDEXES
-- =========================================

CREATE INDEX IF NOT EXISTS idx_support_customer
ON support_tickets(customer_id);

CREATE INDEX IF NOT EXISTS idx_support_status
ON support_tickets(status);

CREATE INDEX IF NOT EXISTS idx_support_assigned
ON support_tickets(assigned_to);

CREATE INDEX IF NOT EXISTS idx_support_created
ON support_tickets(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_support_messages_ticket
ON support_messages(ticket_id, created_at);


-- =========================================
-- UPDATED AT TRIGGER
-- =========================================

DROP TRIGGER IF EXISTS update_support_tickets_updated_at
ON support_tickets;

CREATE TRIGGER update_support_tickets_updated_at
BEFORE UPDATE ON support_tickets
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();

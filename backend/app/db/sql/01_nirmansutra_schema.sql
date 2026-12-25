-- =====================================================================
-- NirmanSutra PostgreSQL schema (3NF): 21 tables, 49 foreign keys
-- Source: ERD "Corrected 3NF Entity-Relationship Diagram" + FK reference sheet
-- Target: PostgreSQL 13 or newer (uses built-in gen_random_uuid())
-- Money is stored as BIGINT paisa (1 NPR = 100 paisa), never floats.
-- Run order: extensions -> enum types -> tables -> deferred FK -> indexes -> triggers
-- =====================================================================

BEGIN;

-- ---------------------------------------------------------------------
-- 1. Enum types
-- ---------------------------------------------------------------------
CREATE TYPE user_role           AS ENUM ('customer', 'engineer', 'contractor', 'foreman', 'admin');
CREATE TYPE user_status         AS ENUM ('active', 'suspended', 'deactivated');
CREATE TYPE license_class       AS ENUM ('A', 'B', 'C', 'D');
CREATE TYPE document_type       AS ENUM ('nec_certificate', 'pan_vat_certificate', 'contractor_license',
                                         'car_insurance', 'workmen_compensation_insurance');
CREATE TYPE risk_level          AS ENUM ('low', 'medium', 'high');
CREATE TYPE review_status       AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE project_status      AS ENUM ('brief_submitted', 'engineer_matched', 'boq_in_review',
                                         'design_locked', 'contractor_awarded', 'in_progress',
                                         'completed', 'cancelled');
CREATE TYPE boq_status          AS ENUM ('draft', 'locked');
CREATE TYPE boq_category        AS ENUM ('structural', 'mep', 'finishing', 'preliminary');
CREATE TYPE bid_source          AS ENUM ('marketplace', 'engineer_invite');
CREATE TYPE bid_status          AS ENUM ('pending', 'accepted', 'rejected');
CREATE TYPE milestone_status    AS ENUM ('pending', 'funded', 'signed_off', 'released', 'disputed', 'refunded');
CREATE TYPE tx_type             AS ENUM ('deposit', 'payout', 'fee');
CREATE TYPE gateway_provider    AS ENUM ('khalti', 'esewa');
CREATE TYPE dispute_status      AS ENUM ('open', 'under_review', 'resolved');
CREATE TYPE chat_phase          AS ENUM ('2p', '3p');
CREATE TYPE task_status         AS ENUM ('ongoing', 'done');
CREATE TYPE rating_type         AS ENUM ('milestone', 'final');
CREATE TYPE portfolio_source    AS ENUM ('verified', 'self_reported');

-- ---------------------------------------------------------------------
-- 2. Identity and profiles
-- ---------------------------------------------------------------------
CREATE TABLE users (
    id             UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    email          VARCHAR(255) NOT NULL UNIQUE,
    phone          VARCHAR(30)  NOT NULL,
    password_hash  VARCHAR(255) NOT NULL,
    full_name      VARCHAR(120) NOT NULL,
    role           user_role    NOT NULL,
    is_verified    BOOLEAN      NOT NULL DEFAULT FALSE,
    status         user_status  NOT NULL DEFAULT 'active',
    created_at     TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT users_email_lowercase CHECK (email = lower(email))
);

CREATE TABLE engineer_profiles (
    user_id          UUID         PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    nec_reg_no       VARCHAR(50)  NOT NULL UNIQUE,
    discipline       VARCHAR(80)  NOT NULL,
    category         VARCHAR(40)  NOT NULL,
    experience_years SMALLINT     NOT NULL CHECK (experience_years >= 0),
    bio              TEXT,
    avg_rating       NUMERIC(3,2) NOT NULL DEFAULT 0 CHECK (avg_rating BETWEEN 0 AND 5)  -- derived cache
);

CREATE TABLE contractor_profiles (
    user_id        UUID          PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    company_name   VARCHAR(160)  NOT NULL,
    pan_vat_no     VARCHAR(30)   NOT NULL UNIQUE,
    license_no     VARCHAR(50)   NOT NULL UNIQUE,
    license_class  license_class NOT NULL,
    car_ins_expiry DATE          NOT NULL,
    wc_ins_expiry  DATE          NOT NULL,
    avg_rating     NUMERIC(3,2)  NOT NULL DEFAULT 0 CHECK (avg_rating BETWEEN 0 AND 5)  -- derived cache
);

CREATE TABLE worker_profiles (
    user_id        UUID         PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    contractor_id  UUID         NOT NULL REFERENCES contractor_profiles(user_id) ON DELETE RESTRICT,
    trade_role     VARCHAR(60)  NOT NULL,
    is_active      BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at     TIMESTAMPTZ  NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------
-- 3. Files, notifications, audit
-- ---------------------------------------------------------------------
CREATE TABLE stored_files (
    id               UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    uploaded_by      UUID         NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    s3_key           VARCHAR(500) NOT NULL UNIQUE,
    file_name        VARCHAR(255) NOT NULL,
    mime_type        VARCHAR(120) NOT NULL,
    file_size_bytes  BIGINT       NOT NULL CHECK (file_size_bytes > 0),
    sha256_hash      CHAR(64)     NOT NULL CHECK (sha256_hash ~ '^[0-9a-f]{64}$'),
    created_at       TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE notifications (
    id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    event_type  VARCHAR(60)  NOT NULL,
    title       VARCHAR(160) NOT NULL,
    message     TEXT         NOT NULL,
    is_read     BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE audit_logs (
    id            UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id      UUID         NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    entity_type   VARCHAR(60)  NOT NULL,
    entity_id     UUID         NOT NULL,           -- polymorphic: no FK by design
    action        VARCHAR(60)  NOT NULL,
    metadata_json JSONB        NOT NULL DEFAULT '{}'::jsonb,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE compliance_submissions (
    id                UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id           UUID          NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    file_id           UUID          NOT NULL REFERENCES stored_files(id) ON DELETE RESTRICT,
    document_type     document_type NOT NULL,
    ai_extracted_json JSONB         NOT NULL DEFAULT '{}'::jsonb,
    rule_flags_json   JSONB         NOT NULL DEFAULT '{}'::jsonb,
    risk_score        risk_level    NOT NULL,
    status            review_status NOT NULL DEFAULT 'pending',
    reviewed_by       UUID          REFERENCES users(id) ON DELETE RESTRICT,
    reviewed_at       TIMESTAMPTZ,
    CONSTRAINT compliance_review_consistent
        CHECK ((status = 'pending') = (reviewed_by IS NULL AND reviewed_at IS NULL))
);

-- ---------------------------------------------------------------------
-- 4. Projects, BOQ and bids
--    projects.accepted_bid_id needs contractor_bids, which needs projects,
--    so that one foreign key is added afterwards (step 5).
-- ---------------------------------------------------------------------
CREATE TABLE projects (
    id                  UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id         UUID           NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    engineer_id         UUID           REFERENCES engineer_profiles(user_id) ON DELETE RESTRICT,
    accepted_bid_id     UUID           UNIQUE,
    title               VARCHAR(160)   NOT NULL,
    district            VARCHAR(80)    NOT NULL,
    plot_area_sqft      NUMERIC(10,2)  NOT NULL CHECK (plot_area_sqft > 0),
    lalpurja_file_id    UUID           NOT NULL REFERENCES stored_files(id) ON DELETE RESTRICT,
    naksha_file_id      UUID           REFERENCES stored_files(id) ON DELETE RESTRICT,
    target_budget_paisa BIGINT         NOT NULL CHECK (target_budget_paisa > 0),
    status              project_status NOT NULL DEFAULT 'brief_submitted',
    design_locked_at    TIMESTAMPTZ,
    created_at          TIMESTAMPTZ    NOT NULL DEFAULT now()
);

CREATE TABLE boq_versions (
    id                 UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id         UUID        NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    version_number     SMALLINT    NOT NULL CHECK (version_number > 0),
    status             boq_status  NOT NULL DEFAULT 'draft',
    total_amount_paisa BIGINT      NOT NULL DEFAULT 0 CHECK (total_amount_paisa >= 0),
    blueprint_file_id  UUID        REFERENCES stored_files(id) ON DELETE RESTRICT,
    locked_by          UUID        REFERENCES users(id) ON DELETE RESTRICT,
    locked_at          TIMESTAMPTZ,
    UNIQUE (project_id, version_number),
    CONSTRAINT boq_lock_consistent
        CHECK ((status = 'locked') = (locked_by IS NOT NULL AND locked_at IS NOT NULL))
);

CREATE TABLE boq_items (
    id               UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    boq_version_id   UUID          NOT NULL REFERENCES boq_versions(id) ON DELETE CASCADE,
    category         boq_category  NOT NULL,
    description      VARCHAR(255)  NOT NULL,
    unit             VARCHAR(30)   NOT NULL,
    quantity         NUMERIC(12,3) NOT NULL CHECK (quantity > 0),
    unit_rate_paisa  BIGINT        NOT NULL CHECK (unit_rate_paisa >= 0),
    subtotal_paisa   BIGINT        GENERATED ALWAYS AS (round(quantity * unit_rate_paisa)::bigint) STORED
);

CREATE TABLE contractor_bids (
    id                 UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id         UUID        NOT NULL REFERENCES projects(id) ON DELETE RESTRICT,
    contractor_id      UUID        NOT NULL REFERENCES contractor_profiles(user_id) ON DELETE RESTRICT,
    boq_version_id     UUID        NOT NULL REFERENCES boq_versions(id) ON DELETE RESTRICT,
    invited_by_eng_id  UUID        REFERENCES engineer_profiles(user_id) ON DELETE RESTRICT,
    source             bid_source  NOT NULL,
    bid_amount_paisa   BIGINT      NOT NULL CHECK (bid_amount_paisa > 0),
    estimated_days     INTEGER     NOT NULL CHECK (estimated_days > 0),
    status             bid_status  NOT NULL DEFAULT 'pending',
    UNIQUE (project_id, contractor_id),   -- one bid per contractor per project
    CONSTRAINT bid_invite_consistent
        CHECK ((source = 'engineer_invite') = (invited_by_eng_id IS NOT NULL))
);

-- ---------------------------------------------------------------------
-- 5. Close the projects <-> contractor_bids loop (FK #15)
--    DEFERRABLE so a project and its winning bid can be set in one transaction.
-- ---------------------------------------------------------------------
ALTER TABLE projects
    ADD CONSTRAINT projects_accepted_bid_fk
    FOREIGN KEY (accepted_bid_id) REFERENCES contractor_bids(id)
    ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;

-- ---------------------------------------------------------------------
-- 6. Escrow, ledger and disputes
-- ---------------------------------------------------------------------
CREATE TABLE escrow_milestones (
    id                  UUID             PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id          UUID             NOT NULL REFERENCES projects(id) ON DELETE RESTRICT,
    engineer_signoff_by UUID             REFERENCES engineer_profiles(user_id) ON DELETE RESTRICT,
    sequence_order      SMALLINT         NOT NULL CHECK (sequence_order > 0),
    title               VARCHAR(120)     NOT NULL,
    start_date          DATE             NOT NULL,
    due_date            DATE             NOT NULL,
    amount_paisa        BIGINT           NOT NULL CHECK (amount_paisa > 0),
    platform_fee_paisa  BIGINT           NOT NULL DEFAULT 0 CHECK (platform_fee_paisa >= 0),
    status              milestone_status NOT NULL DEFAULT 'pending',
    UNIQUE (project_id, sequence_order),
    CHECK (due_date >= start_date)
);

CREATE TABLE transactions_ledger (
    id                   UUID             PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id           UUID             NOT NULL REFERENCES projects(id) ON DELETE RESTRICT,
    milestone_id         UUID             REFERENCES escrow_milestones(id) ON DELETE RESTRICT,
    payer_id             UUID             NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    payee_id             UUID             REFERENCES users(id) ON DELETE RESTRICT,
    tx_type              tx_type          NOT NULL,
    amount_paisa         BIGINT           NOT NULL CHECK (amount_paisa > 0),
    gateway_provider     gateway_provider NOT NULL,
    gateway_ref_id       VARCHAR(120)     UNIQUE,   -- NULL for internal payouts/fees
    verified_server_side BOOLEAN          NOT NULL DEFAULT FALSE,
    created_at           TIMESTAMPTZ      NOT NULL DEFAULT now(),
    -- milestone is optional only for non-milestone fees (e.g. the design fee)
    CONSTRAINT ledger_milestone_required CHECK (milestone_id IS NOT NULL OR tx_type = 'fee')
);

CREATE TABLE disputes (
    id            UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
    milestone_id  UUID           NOT NULL REFERENCES escrow_milestones(id) ON DELETE RESTRICT,
    raised_by     UUID           NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    admin_id      UUID           REFERENCES users(id) ON DELETE RESTRICT,
    reason        TEXT           NOT NULL,
    status        dispute_status NOT NULL DEFAULT 'open',
    ruling_notes  TEXT,
    resolved_at   TIMESTAMPTZ,
    CONSTRAINT dispute_resolved_consistent
        CHECK ((status = 'resolved') = (resolved_at IS NOT NULL))
);

-- ---------------------------------------------------------------------
-- 7. Chat
-- ---------------------------------------------------------------------
CREATE TABLE chat_rooms (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id  UUID        NOT NULL UNIQUE REFERENCES projects(id) ON DELETE CASCADE,
    phase       chat_phase  NOT NULL DEFAULT '2p',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE chat_messages (
    id                  UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    room_id             UUID        NOT NULL REFERENCES chat_rooms(id) ON DELETE CASCADE,
    sender_id           UUID        NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    message_text        TEXT        NOT NULL,
    attachment_file_id  UUID        REFERENCES stored_files(id) ON DELETE RESTRICT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------
-- 8. Site execution
-- ---------------------------------------------------------------------
CREATE TABLE site_tasks (
    id                  UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    milestone_id        UUID        NOT NULL REFERENCES escrow_milestones(id) ON DELETE RESTRICT,
    assigned_by_id      UUID        NOT NULL REFERENCES contractor_profiles(user_id) ON DELETE RESTRICT,
    assigned_worker_id  UUID        REFERENCES worker_profiles(user_id) ON DELETE SET NULL,
    title               VARCHAR(160) NOT NULL,
    status              task_status NOT NULL DEFAULT 'ongoing',
    due_date            DATE
);

CREATE TABLE daily_site_logs (
    id                  UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    client_offline_uuid UUID          NOT NULL UNIQUE,   -- makes offline sync idempotent
    site_task_id        UUID          NOT NULL REFERENCES site_tasks(id) ON DELETE RESTRICT,
    worker_id           UUID          NOT NULL REFERENCES worker_profiles(user_id) ON DELETE RESTRICT,
    photo_file_id       UUID          NOT NULL REFERENCES stored_files(id) ON DELETE RESTRICT,
    gps_latitude        NUMERIC(9,6)  NOT NULL CHECK (gps_latitude  BETWEEN -90  AND 90),
    gps_longitude       NUMERIC(9,6)  NOT NULL CHECK (gps_longitude BETWEEN -180 AND 180),
    captured_at         TIMESTAMPTZ   NOT NULL,
    synced_at           TIMESTAMPTZ   NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------
-- 9. Ratings and portfolios
-- ---------------------------------------------------------------------
CREATE TABLE ratings (
    id             UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id     UUID        NOT NULL REFERENCES projects(id) ON DELETE RESTRICT,
    milestone_id   UUID        REFERENCES escrow_milestones(id) ON DELETE RESTRICT,
    rater_id       UUID        NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    ratee_id       UUID        NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    rating_type    rating_type NOT NULL,
    score          SMALLINT    NOT NULL CHECK (score BETWEEN 1 AND 5),
    is_flagged_low BOOLEAN     NOT NULL DEFAULT FALSE,
    CHECK (rater_id <> ratee_id),
    -- final closeout ratings have no milestone; milestone ratings must have one
    CONSTRAINT rating_milestone_consistent
        CHECK ((rating_type = 'final') = (milestone_id IS NULL))
);

CREATE TABLE portfolio_items (
    id               UUID             PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id          UUID             NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    project_id       UUID             REFERENCES projects(id) ON DELETE SET NULL,
    cover_file_id    UUID             REFERENCES stored_files(id) ON DELETE RESTRICT,
    source_type      portfolio_source NOT NULL,
    title            VARCHAR(160)     NOT NULL,
    completion_date  DATE             NOT NULL,
    -- self-reported items never point at a platform project
    CONSTRAINT portfolio_self_reported_no_project
        CHECK (source_type <> 'self_reported' OR project_id IS NULL)
);

-- ---------------------------------------------------------------------
-- 10. Indexes (PostgreSQL does not index foreign-key columns automatically)
-- ---------------------------------------------------------------------
CREATE INDEX idx_users_role                    ON users (role);
CREATE INDEX idx_worker_profiles_contractor    ON worker_profiles (contractor_id);
CREATE INDEX idx_stored_files_uploaded_by      ON stored_files (uploaded_by);
CREATE INDEX idx_stored_files_sha256           ON stored_files (sha256_hash);       -- duplicate-file fraud check
CREATE INDEX idx_notifications_user_unread     ON notifications (user_id, is_read, created_at DESC);
CREATE INDEX idx_audit_logs_entity             ON audit_logs (entity_type, entity_id);
CREATE INDEX idx_audit_logs_actor              ON audit_logs (actor_id);
CREATE INDEX idx_compliance_user               ON compliance_submissions (user_id);
CREATE INDEX idx_compliance_file               ON compliance_submissions (file_id);
CREATE INDEX idx_compliance_pending            ON compliance_submissions (risk_score) WHERE status = 'pending';
CREATE INDEX idx_projects_customer             ON projects (customer_id);
CREATE INDEX idx_projects_engineer             ON projects (engineer_id);
CREATE INDEX idx_projects_status               ON projects (status);
CREATE INDEX idx_boq_items_version             ON boq_items (boq_version_id);
CREATE INDEX idx_bids_project                  ON contractor_bids (project_id);
CREATE INDEX idx_bids_contractor               ON contractor_bids (contractor_id);
CREATE INDEX idx_bids_boq_version              ON contractor_bids (boq_version_id);
CREATE INDEX idx_milestones_project            ON escrow_milestones (project_id);
CREATE INDEX idx_ledger_project                ON transactions_ledger (project_id);
CREATE INDEX idx_ledger_milestone              ON transactions_ledger (milestone_id);
CREATE INDEX idx_ledger_payer                  ON transactions_ledger (payer_id);
CREATE INDEX idx_ledger_payee                  ON transactions_ledger (payee_id);
CREATE INDEX idx_disputes_milestone            ON disputes (milestone_id);
-- at most one unresolved dispute per milestone (FK rule #30)
CREATE UNIQUE INDEX uq_one_open_dispute_per_milestone ON disputes (milestone_id) WHERE status <> 'resolved';
CREATE INDEX idx_chat_messages_room            ON chat_messages (room_id, created_at);
CREATE INDEX idx_site_tasks_milestone          ON site_tasks (milestone_id);
CREATE INDEX idx_site_tasks_worker             ON site_tasks (assigned_worker_id);
CREATE INDEX idx_daily_logs_task               ON daily_site_logs (site_task_id);
CREATE INDEX idx_daily_logs_worker             ON daily_site_logs (worker_id);
CREATE INDEX idx_ratings_ratee                 ON ratings (ratee_id);
CREATE INDEX idx_ratings_project               ON ratings (project_id);
-- one rating per rater/ratee per milestone, and one final rating per rater/ratee per project
CREATE UNIQUE INDEX uq_rating_per_milestone ON ratings (project_id, milestone_id, rater_id, ratee_id) WHERE milestone_id IS NOT NULL;
CREATE UNIQUE INDEX uq_rating_final         ON ratings (project_id, rater_id, ratee_id)               WHERE milestone_id IS NULL;
CREATE INDEX idx_portfolio_user                ON portfolio_items (user_id);

-- ---------------------------------------------------------------------
-- 11. Triggers
-- ---------------------------------------------------------------------

-- 11a. Ledger and audit rows are append-only ("entries cannot be edited").
CREATE FUNCTION forbid_update_delete() RETURNS trigger AS $$
BEGIN
    RAISE EXCEPTION '% is append-only: % is not allowed', TG_TABLE_NAME, TG_OP;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_ledger_append_only
    BEFORE UPDATE OR DELETE ON transactions_ledger
    FOR EACH ROW EXECUTE FUNCTION forbid_update_delete();

CREATE TRIGGER trg_audit_append_only
    BEFORE UPDATE OR DELETE ON audit_logs
    FOR EACH ROW EXECUTE FUNCTION forbid_update_delete();

-- 11b. A locked BOQ cannot be changed (Design-First rule).
CREATE FUNCTION protect_locked_boq() RETURNS trigger AS $$
DECLARE
    v_id UUID;
BEGIN
    v_id := CASE WHEN TG_OP = 'DELETE' THEN OLD.boq_version_id ELSE NEW.boq_version_id END;
    IF EXISTS (SELECT 1 FROM boq_versions WHERE id = v_id AND status = 'locked') THEN
        RAISE EXCEPTION 'BOQ version % is locked and cannot be modified', v_id;
    END IF;
    RETURN CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_boq_items_locked
    BEFORE INSERT OR UPDATE OR DELETE ON boq_items
    FOR EACH ROW EXECUTE FUNCTION protect_locked_boq();

-- 11c. Keep boq_versions.total_amount_paisa equal to the sum of its items.
CREATE FUNCTION refresh_boq_total() RETURNS trigger AS $$
DECLARE
    v_id UUID;
BEGIN
    v_id := CASE WHEN TG_OP = 'DELETE' THEN OLD.boq_version_id ELSE NEW.boq_version_id END;
    UPDATE boq_versions
       SET total_amount_paisa = COALESCE((SELECT SUM(subtotal_paisa) FROM boq_items WHERE boq_version_id = v_id), 0)
     WHERE id = v_id;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_boq_total
    AFTER INSERT OR UPDATE OR DELETE ON boq_items
    FOR EACH ROW EXECUTE FUNCTION refresh_boq_total();

-- 11d. Recompute the derived avg_rating cache after a rating is added.
CREATE FUNCTION refresh_avg_rating() RETURNS trigger AS $$
DECLARE
    v_ratee UUID;
    v_avg   NUMERIC(3,2);
BEGIN
    v_ratee := CASE WHEN TG_OP = 'DELETE' THEN OLD.ratee_id ELSE NEW.ratee_id END;
    SELECT COALESCE(round(avg(score)::numeric, 2), 0) INTO v_avg FROM ratings WHERE ratee_id = v_ratee;
    UPDATE engineer_profiles   SET avg_rating = v_avg WHERE user_id = v_ratee;
    UPDATE contractor_profiles SET avg_rating = v_avg WHERE user_id = v_ratee;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_ratings_avg
    AFTER INSERT OR UPDATE OF score OR DELETE ON ratings
    FOR EACH ROW EXECUTE FUNCTION refresh_avg_rating();

COMMIT;

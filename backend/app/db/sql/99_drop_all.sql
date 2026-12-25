-- Development only: removes every NirmanSutra object. Used by `alembic downgrade`.
BEGIN;
DROP TABLE IF EXISTS
    portfolio_items, ratings, daily_site_logs, site_tasks, chat_messages, chat_rooms,
    disputes, transactions_ledger, escrow_milestones, contractor_bids, boq_items, boq_versions,
    projects, compliance_submissions, audit_logs, notifications, stored_files,
    worker_profiles, contractor_profiles, engineer_profiles, users CASCADE;
DROP FUNCTION IF EXISTS forbid_update_delete(), protect_locked_boq(), refresh_boq_total(), refresh_avg_rating() CASCADE;
DROP TYPE IF EXISTS
    user_role, user_status, license_class, document_type, risk_level, review_status, project_status,
    boq_status, boq_category, bid_source, bid_status, milestone_status, tx_type, gateway_provider,
    dispute_status, chat_phase, task_status, rating_type, portfolio_source;
COMMIT;

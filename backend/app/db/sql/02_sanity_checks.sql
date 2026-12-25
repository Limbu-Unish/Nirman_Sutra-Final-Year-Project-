-- =====================================================================
-- NirmanSutra sanity checks. Safe to run: everything is rolled back at the end.
-- Run:  psql -d nirmansutra -f 02_sanity_checks.sql
-- Every line should say PASS. A FAIL line means a rule is not enforced.
-- =====================================================================
\set ON_ERROR_STOP on
\set QUIET on
SET client_min_messages = notice;
BEGIN;

-- helper: PASS if the statement raises an error, FAIL if it succeeds
CREATE FUNCTION pg_temp.must_fail(label text, stmt text) RETURNS void AS $$
BEGIN
    BEGIN
        EXECUTE stmt;
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'PASS  %  (blocked: %)', label, split_part(SQLERRM, E'\n', 1);
        RETURN;
    END;
    RAISE NOTICE 'FAIL  %  (statement was accepted)', label;
END;
$$ LANGUAGE plpgsql;

CREATE FUNCTION pg_temp.must_equal(label text, actual anyelement, expected anyelement) RETURNS void AS $$
BEGIN
    IF actual IS NOT DISTINCT FROM expected THEN
        RAISE NOTICE 'PASS  %  (= %)', label, actual;
    ELSE
        RAISE NOTICE 'FAIL  %  (got %, expected %)', label, actual, expected;
    END IF;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE
    h       text := repeat('a', 64);
    cust    uuid := gen_random_uuid();  eng  uuid := gen_random_uuid();
    con     uuid := gen_random_uuid();  fore uuid := gen_random_uuid();
    adm     uuid := gen_random_uuid();  cust2 uuid := gen_random_uuid();  fore2 uuid := gen_random_uuid();
    f1 uuid := gen_random_uuid(); f2 uuid := gen_random_uuid(); f3 uuid := gen_random_uuid();
    proj uuid := gen_random_uuid(); boq uuid := gen_random_uuid();
    bid uuid := gen_random_uuid();  ms uuid := gen_random_uuid(); ms2 uuid := gen_random_uuid();
    task uuid := gen_random_uuid(); log1 uuid := gen_random_uuid();
    disp uuid := gen_random_uuid();
BEGIN
    -- users of all five roles
    INSERT INTO users (id,email,phone,password_hash,full_name,role,is_verified) VALUES
      (cust ,'ram@x.com' ,'9800000001','h','Ram Customer','customer',true),
      (eng  ,'sita@x.com','9800000002','h','Sita Engineer','engineer',true),
      (con  ,'hari@x.com','9800000003','h','Hari Contractor','contractor',true),
      (fore ,'fore@x.com','9800000004','h','Foreman One','foreman',true),
      (adm  ,'adm@x.com' ,'9800000005','h','Admin','admin',true),
      (cust2,'ram2@x.com','9800000006','h','Other Customer','customer',true);
    INSERT INTO engineer_profiles VALUES (eng,'NEC-1','Civil','A',8,NULL,0);
    INSERT INTO contractor_profiles VALUES (con,'Hari Builders','PAN-1','LIC-1','B',current_date+300,current_date+300,0);
    INSERT INTO worker_profiles (user_id,contractor_id,trade_role) VALUES (fore,con,'Mason');
    INSERT INTO stored_files (id,uploaded_by,s3_key,file_name,mime_type,file_size_bytes,sha256_hash) VALUES
      (f1,cust,'k/lalpurja','lalpurja.pdf','application/pdf',1000,h),
      (f2,cust,'k/naksha','naksha.pdf','application/pdf',1000,h),
      (f3,fore,'k/photo','photo.jpg','image/jpeg',1000,h);
    RAISE NOTICE '--- happy path: all 5 roles, profiles and files inserted';

    -- project -> BOQ -> items -> lock
    INSERT INTO projects (id,customer_id,engineer_id,title,district,plot_area_sqft,lalpurja_file_id,naksha_file_id,target_budget_paisa)
      VALUES (proj,cust,eng,'Ram House','Sunsari',1500,f1,f2,500000000);
    INSERT INTO boq_versions (id,project_id,version_number) VALUES (boq,proj,1);
    INSERT INTO boq_items (boq_version_id,category,description,unit,quantity,unit_rate_paisa) VALUES
      (boq,'structural','Concrete M20','m3',10.5,1200000),
      (boq,'finishing','Paint','sqft',2000,5000);
    PERFORM pg_temp.must_equal('BOQ item subtotal is generated', (SELECT subtotal_paisa FROM boq_items WHERE description='Concrete M20'), 12600000::bigint);
    PERFORM pg_temp.must_equal('BOQ total auto-updates', (SELECT total_amount_paisa FROM boq_versions WHERE id=boq), 22600000::bigint);
    UPDATE boq_versions SET status='locked', locked_by=cust, locked_at=now() WHERE id=boq;
    UPDATE projects SET status='design_locked', design_locked_at=now() WHERE id=proj;
    PERFORM pg_temp.must_fail('cannot add item to a locked BOQ',
      format($f$INSERT INTO boq_items (boq_version_id,category,description,unit,quantity,unit_rate_paisa) VALUES (%L,'mep','x','u',1,1)$f$, boq));
    PERFORM pg_temp.must_fail('cannot change item of a locked BOQ',
      format($f$UPDATE boq_items SET quantity=99 WHERE boq_version_id=%L$f$, boq));
    PERFORM pg_temp.must_fail('cannot mark BOQ locked without locked_by',
      format($f$INSERT INTO boq_versions (project_id,version_number,status) VALUES (%L,2,'locked')$f$, proj));

    -- bids and the circular accepted_bid FK (deferred)
    PERFORM pg_temp.must_fail('engineer_invite bid needs invited_by_eng_id',
      format($f$INSERT INTO contractor_bids (project_id,contractor_id,boq_version_id,source,bid_amount_paisa,estimated_days) VALUES (%L,%L,%L,'engineer_invite',1,1)$f$, proj, con, boq));
    INSERT INTO contractor_bids (id,project_id,contractor_id,boq_version_id,invited_by_eng_id,source,bid_amount_paisa,estimated_days)
      VALUES (bid,proj,con,boq,eng,'engineer_invite',21000000,120);
    PERFORM pg_temp.must_fail('same contractor cannot bid twice on a project',
      format($f$INSERT INTO contractor_bids (project_id,contractor_id,boq_version_id,source,bid_amount_paisa,estimated_days) VALUES (%L,%L,%L,'marketplace',1,1)$f$, proj, con, boq));
    UPDATE contractor_bids SET status='accepted' WHERE id=bid;
    UPDATE projects SET accepted_bid_id=bid, status='contractor_awarded' WHERE id=proj;
    RAISE NOTICE 'PASS  accepted_bid_id set (deferrable FK)';

    -- escrow, ledger
    INSERT INTO escrow_milestones (id,project_id,sequence_order,title,start_date,due_date,amount_paisa,platform_fee_paisa)
      VALUES (ms,proj,1,'Foundation',current_date,current_date+30,5000000,100000),
             (ms2,proj,2,'Plinth',current_date+31,current_date+60,5000000,100000);
    PERFORM pg_temp.must_fail('duplicate milestone sequence in a project',
      format($f$INSERT INTO escrow_milestones (project_id,sequence_order,title,start_date,due_date,amount_paisa) VALUES (%L,1,'dup',current_date,current_date,1)$f$, proj));
    INSERT INTO transactions_ledger (project_id,milestone_id,payer_id,tx_type,amount_paisa,gateway_provider,gateway_ref_id,verified_server_side)
      VALUES (proj,ms,cust,'deposit',5100000,'khalti','KH-001',true);
    PERFORM pg_temp.must_fail('duplicate gateway reference rejected',
      format($f$INSERT INTO transactions_ledger (project_id,milestone_id,payer_id,tx_type,amount_paisa,gateway_provider,gateway_ref_id) VALUES (%L,%L,%L,'deposit',1,'khalti','KH-001')$f$, proj, ms, cust));
    PERFORM pg_temp.must_fail('non-fee ledger row needs a milestone',
      format($f$INSERT INTO transactions_ledger (project_id,payer_id,tx_type,amount_paisa,gateway_provider) VALUES (%L,%L,'deposit',1,'esewa')$f$, proj, cust));
    INSERT INTO transactions_ledger (project_id,payer_id,tx_type,amount_paisa,gateway_provider)
      VALUES (proj,cust,'fee',50000,'esewa');
    RAISE NOTICE 'PASS  design fee without milestone allowed';
    PERFORM pg_temp.must_fail('ledger rows cannot be updated', $f$UPDATE transactions_ledger SET amount_paisa = 1$f$);
    PERFORM pg_temp.must_fail('ledger rows cannot be deleted', $f$DELETE FROM transactions_ledger$f$);
    PERFORM pg_temp.must_fail('negative amount rejected',
      format($f$INSERT INTO transactions_ledger (project_id,milestone_id,payer_id,tx_type,amount_paisa,gateway_provider) VALUES (%L,%L,%L,'deposit',-5,'khalti')$f$, proj, ms, cust));

    -- disputes: one unresolved dispute per milestone
    INSERT INTO disputes (id,milestone_id,raised_by,reason) VALUES (disp,ms,cust,'Work incomplete');
    PERFORM pg_temp.must_fail('second open dispute on same milestone',
      format($f$INSERT INTO disputes (milestone_id,raised_by,reason) VALUES (%L,%L,'again')$f$, ms, con));
    UPDATE disputes SET status='resolved', admin_id=adm, resolved_at=now(), ruling_notes='ok' WHERE id=disp;
    INSERT INTO disputes (milestone_id,raised_by,reason) VALUES (ms,con,'new issue after resolution');
    RAISE NOTICE 'PASS  new dispute allowed after the previous one is resolved';

    -- site execution, offline sync
    INSERT INTO site_tasks (id,milestone_id,assigned_by_id,assigned_worker_id,title) VALUES (task,ms,con,fore,'Pour footing');
    INSERT INTO daily_site_logs (id,client_offline_uuid,site_task_id,worker_id,photo_file_id,gps_latitude,gps_longitude,captured_at)
      VALUES (log1,'11111111-1111-1111-1111-111111111111',task,fore,f3,26.6646,87.2718,now());
    PERFORM pg_temp.must_fail('offline log synced twice (idempotent)',
      format($f$INSERT INTO daily_site_logs (client_offline_uuid,site_task_id,worker_id,photo_file_id,gps_latitude,gps_longitude,captured_at) VALUES ('11111111-1111-1111-1111-111111111111',%L,%L,%L,26,87,now())$f$, task, fore, f3));
    PERFORM pg_temp.must_fail('GPS latitude out of range',
      format($f$INSERT INTO daily_site_logs (client_offline_uuid,site_task_id,worker_id,photo_file_id,gps_latitude,gps_longitude,captured_at) VALUES (gen_random_uuid(),%L,%L,%L,126,87,now())$f$, task, fore, f3));

    -- ratings
    INSERT INTO ratings (project_id,milestone_id,rater_id,ratee_id,rating_type,score) VALUES (proj,ms,cust,con,'milestone',5);
    INSERT INTO ratings (project_id,rater_id,ratee_id,rating_type,score) VALUES (proj,cust,con,'final',4);
    PERFORM pg_temp.must_equal('contractor avg_rating cache updated', (SELECT avg_rating FROM contractor_profiles WHERE user_id=con), 4.50::numeric);
    PERFORM pg_temp.must_fail('score 6 rejected',
      format($f$INSERT INTO ratings (project_id,milestone_id,rater_id,ratee_id,rating_type,score) VALUES (%L,%L,%L,%L,'milestone',6)$f$, proj, ms2, cust, con));
    PERFORM pg_temp.must_fail('final rating must not have a milestone',
      format($f$INSERT INTO ratings (project_id,milestone_id,rater_id,ratee_id,rating_type,score) VALUES (%L,%L,%L,%L,'final',3)$f$, proj, ms2, cust, con));
    PERFORM pg_temp.must_fail('duplicate milestone rating',
      format($f$INSERT INTO ratings (project_id,milestone_id,rater_id,ratee_id,rating_type,score) VALUES (%L,%L,%L,%L,'milestone',3)$f$, proj, ms, cust, con));
    PERFORM pg_temp.must_fail('cannot rate yourself',
      format($f$INSERT INTO ratings (project_id,milestone_id,rater_id,ratee_id,rating_type,score) VALUES (%L,%L,%L,%L,'milestone',3)$f$, proj, ms2, cust, cust));

    -- portfolio
    INSERT INTO portfolio_items (user_id,project_id,source_type,title,completion_date) VALUES (con,proj,'verified','Ram House',current_date);
    INSERT INTO portfolio_items (user_id,source_type,title,completion_date) VALUES (con,'self_reported','Old house',current_date);
    PERFORM pg_temp.must_fail('self-reported item cannot link a platform project',
      format($f$INSERT INTO portfolio_items (user_id,project_id,source_type,title,completion_date) VALUES (%L,%L,'self_reported','x',current_date)$f$, con, proj));

    -- identity and compliance
    PERFORM pg_temp.must_fail('email must be lower case',
      $f$INSERT INTO users (email,phone,password_hash,full_name,role) VALUES ('UPPER@x.com','1','h','x','customer')$f$);
    PERFORM pg_temp.must_fail('duplicate email',
      $f$INSERT INTO users (email,phone,password_hash,full_name,role) VALUES ('ram@x.com','1','h','x','customer')$f$);
    PERFORM pg_temp.must_fail('bad enum value',
      $f$INSERT INTO users (email,phone,password_hash,full_name,role) VALUES ('z@x.com','1','h','x','superuser')$f$);
    PERFORM pg_temp.must_fail('pending submission cannot have a reviewer',
      format($f$INSERT INTO compliance_submissions (user_id,file_id,document_type,risk_score,status,reviewed_by) VALUES (%L,%L,'nec_certificate','low','pending',%L)$f$, eng, f1, adm));
    INSERT INTO compliance_submissions (user_id,file_id,document_type,risk_score) VALUES (eng,f1,'nec_certificate','low');
    INSERT INTO compliance_submissions (user_id,file_id,document_type,risk_score) VALUES (con,f1,'contractor_license','high');
    RAISE NOTICE 'PASS  same file may be submitted twice (duplicate-hash evidence is kept)';

    -- delete rules
    PERFORM pg_temp.must_fail('cannot delete a customer who owns a project (RESTRICT)', format($f$DELETE FROM users WHERE id=%L$f$, cust));
    DELETE FROM users WHERE id = cust2;
    RAISE NOTICE 'PASS  customer without projects can be deleted';
    PERFORM pg_temp.must_fail('cannot delete a worker who has uploaded files and logs (RESTRICT)', format($f$DELETE FROM users WHERE id=%L$f$, fore));
    -- a second foreman with no history: deleting them clears the task assignment (SET NULL)
    INSERT INTO users (id,email,phone,password_hash,full_name,role) VALUES (fore2,'fore2@x.com','9800000007','h','Foreman Two','foreman');
    INSERT INTO worker_profiles (user_id,contractor_id,trade_role) VALUES (fore2,con,'Carpenter');
    UPDATE site_tasks SET assigned_worker_id = fore2 WHERE id = task;
    DELETE FROM users WHERE id = fore2;
    PERFORM pg_temp.must_equal('deleting a worker sets task.assigned_worker_id to NULL', (SELECT assigned_worker_id FROM site_tasks WHERE id=task), NULL::uuid);
END;
$$;

ROLLBACK;
\echo
\echo Done. All changes rolled back; the database is unchanged.

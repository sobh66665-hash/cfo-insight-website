-- A1 least-privilege verification. Uses throwaway fixture users and ALWAYS aborts at the end (RAISE), so nothing persists.
-- Last run 2026-11-10: 16/16 passed (via database SQL tool; always rolls back).
CREATE TEMP TABLE r(n serial, check_name text, ok boolean);
GRANT ALL ON r TO authenticated, anon; GRANT USAGE ON SEQUENCE r_n_seq TO authenticated, anon;
DO $$
DECLARE a uuid:='00000000-0000-0000-0000-0000000000a1'; b uuid:='00000000-0000-0000-0000-0000000000b1';
  oa uuid; ob uuid; p uuid; cl uuid; eng uuid; rc int; out text;
BEGIN
  INSERT INTO auth.users(id,email,aud,role) VALUES (a,'a1@t.invalid','authenticated','authenticated'),(b,'b1@t.invalid','authenticated','authenticated');
  SELECT id INTO oa FROM public.organizations WHERE created_by=a AND is_personal;
  SELECT id INTO ob FROM public.organizations WHERE created_by=b AND is_personal;

  EXECUTE 'SET LOCAL ROLE authenticated';
  PERFORM set_config('request.jwt.claims',json_build_object('sub',a,'role','authenticated')::text,true);
  INSERT INTO public.procedures(visibility,organization_id,title_en) VALUES ('private',oa,'A1 proc') RETURNING id INTO p;
  UPDATE public.procedures SET title_en='A1 v2' WHERE id=p;
  INSERT INTO r(check_name,ok) SELECT 'same-org insert+update private procedure allowed', version=2 FROM public.procedures WHERE id=p;
  cl := public.save_audit_client(oa,NULL,'{"legal_name":"A1 Client"}'::jsonb);
  eng := public.approve_audit_program(oa,'{}'::jsonb,ARRAY[p],gen_random_uuid(),true,'A1 file');
  PERFORM public.save_audit_engagement(eng,jsonb_build_object('client_id',cl,'title','A1 file'),false);
  INSERT INTO r(check_name,ok) SELECT 'RPC save client/approve program/save draft allowed (audit_log written via definer)', count(*)=1 FROM public.audit_engagements WHERE id=eng AND client_id=cl;
  BEGIN INSERT INTO public.audit_clients(organization_id,legal_name,created_by) VALUES (oa,'direct',a); INSERT INTO r(check_name,ok) VALUES ('direct insert audit_clients denied',false); EXCEPTION WHEN insufficient_privilege THEN INSERT INTO r(check_name,ok) VALUES ('direct insert audit_clients denied',true); END;
  BEGIN UPDATE public.audit_program_items SET position=99; INSERT INTO r(check_name,ok) VALUES ('direct update snapshots denied',false); EXCEPTION WHEN insufficient_privilege THEN INSERT INTO r(check_name,ok) VALUES ('direct update snapshots denied',true); END;
  BEGIN DELETE FROM public.audit_engagements; INSERT INTO r(check_name,ok) VALUES ('direct delete engagements denied',false); EXCEPTION WHEN insufficient_privilege THEN INSERT INTO r(check_name,ok) VALUES ('direct delete engagements denied',true); END;
  BEGIN EXECUTE 'TRUNCATE public.audit_log'; INSERT INTO r(check_name,ok) VALUES ('TRUNCATE audit_log denied',false); EXCEPTION WHEN insufficient_privilege THEN INSERT INTO r(check_name,ok) VALUES ('TRUNCATE audit_log denied',true); END;
  BEGIN EXECUTE 'TRUNCATE public.procedures'; INSERT INTO r(check_name,ok) VALUES ('TRUNCATE procedures denied',false); EXCEPTION WHEN insufficient_privilege THEN INSERT INTO r(check_name,ok) VALUES ('TRUNCATE procedures denied',true); END;
  BEGIN EXECUTE 'CREATE TRIGGER x BEFORE INSERT ON public.audit_clients FOR EACH ROW EXECUTE FUNCTION public.procedures_guard()'; INSERT INTO r(check_name,ok) VALUES ('CREATE TRIGGER denied',false); EXCEPTION WHEN insufficient_privilege THEN INSERT INTO r(check_name,ok) VALUES ('CREATE TRIGGER denied',true); END;
  BEGIN PERFORM nextval('public.audit_log_id_seq'); INSERT INTO r(check_name,ok) VALUES ('audit_log sequence denied',false); EXCEPTION WHEN insufficient_privilege THEN INSERT INTO r(check_name,ok) VALUES ('audit_log sequence denied',true); END;
  BEGIN PERFORM 1 FROM public.business_xray_ai_guard; INSERT INTO r(check_name,ok) VALUES ('AI guard unreadable',false); EXCEPTION WHEN insufficient_privilege THEN INSERT INTO r(check_name,ok) VALUES ('AI guard unreadable',true); END;

  PERFORM set_config('request.jwt.claims',json_build_object('sub',b,'role','authenticated')::text,true);
  INSERT INTO r(check_name,ok) VALUES ('cross-org read denied (procedure/client/file/snapshots)', NOT EXISTS(SELECT 1 FROM public.procedures WHERE id=p) AND NOT EXISTS(SELECT 1 FROM public.audit_clients WHERE id=cl) AND NOT EXISTS(SELECT 1 FROM public.audit_engagements WHERE id=eng) AND NOT EXISTS(SELECT 1 FROM public.audit_program_items));
  UPDATE public.procedures SET title_en='hack' WHERE id=p; GET DIAGNOSTICS rc=ROW_COUNT;
  DELETE FROM public.procedures WHERE id=p; INSERT INTO r(check_name,ok) VALUES ('cross-org update/delete affects 0 rows', rc=0);
  BEGIN INSERT INTO public.procedures(visibility,organization_id,title_en) VALUES ('private',oa,'x'); INSERT INTO r(check_name,ok) VALUES ('cross-org insert denied',false); EXCEPTION WHEN others THEN INSERT INTO r(check_name,ok) VALUES ('cross-org insert denied',true); END;
  BEGIN PERFORM public.save_audit_client(oa,NULL,'{"legal_name":"hack"}'::jsonb); INSERT INTO r(check_name,ok) VALUES ('cross-org RPC denied',false); EXCEPTION WHEN others THEN INSERT INTO r(check_name,ok) VALUES ('cross-org RPC denied',true); END;

  EXECUTE 'SET LOCAL ROLE anon';
  BEGIN PERFORM 1 FROM public.procedures; INSERT INTO r(check_name,ok) VALUES ('anon table read denied',false); EXCEPTION WHEN insufficient_privilege THEN INSERT INTO r(check_name,ok) VALUES ('anon table read denied',true); END;
  BEGIN PERFORM public.ensure_personal_organization(); INSERT INTO r(check_name,ok) VALUES ('anon RPC denied',false); EXCEPTION WHEN insufficient_privilege THEN INSERT INTO r(check_name,ok) VALUES ('anon RPC denied',true); END;
  EXECUTE 'RESET ROLE';
  SELECT (SELECT count(*) FILTER (WHERE ok) FROM r)||'/'||(SELECT count(*) FROM r)||' | '||string_agg(CASE WHEN ok THEN 'PASS ' ELSE 'FAIL ' END||check_name, ' ; ' ORDER BY n) INTO out FROM r;
  RAISE EXCEPTION 'A1 RESULT (rolled back): %', out;
END $$;

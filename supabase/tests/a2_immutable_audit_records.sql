-- A2 immutability verification. Throwaway fixtures; ALWAYS aborts at the end (RAISE), so nothing persists.
CREATE TEMP TABLE r(n serial, check_name text, ok boolean);
GRANT ALL ON r TO authenticated; GRANT USAGE ON SEQUENCE r_n_seq TO authenticated;
DO $$
DECLARE a uuid:='00000000-0000-0000-0000-0000000000a2'; oa uuid; p uuid; p2 uuid; eng uuid; prog uuid; out text;
BEGIN
  INSERT INTO auth.users(id,email,aud,role) VALUES (a,'a2@t.invalid','authenticated','authenticated');
  SELECT id INTO oa FROM public.organizations WHERE created_by=a AND is_personal;
  EXECUTE 'SET LOCAL ROLE authenticated';
  PERFORM set_config('request.jwt.claims',json_build_object('sub',a,'role','authenticated')::text,true);
  INSERT INTO public.procedures(visibility,organization_id,title_en) VALUES ('private',oa,'P1') RETURNING id INTO p;
  INSERT INTO public.procedures(visibility,organization_id,title_en) VALUES ('private',oa,'P2') RETURNING id INTO p2;
  UPDATE public.procedures SET title_en='P1 v2' WHERE id=p;
  INSERT INTO r(check_name,ok) SELECT 'editing procedure still adds a version', count(*)=2 FROM public.procedure_versions WHERE procedure_id=p;
  eng := public.approve_audit_program(oa,'{}'::jsonb,ARRAY[p,p2],gen_random_uuid(),true,'A2 file');
  PERFORM public.save_audit_engagement(eng,'{"title":"A2 file"}'::jsonb,false);
  INSERT INTO r(check_name,ok) VALUES ('approve program + save draft still work', eng IS NOT NULL);
  DELETE FROM public.procedures WHERE id=p2;
  INSERT INTO r(check_name,ok) SELECT 'deleting a private procedure still works; snapshot kept, source cleared', NOT EXISTS(SELECT 1 FROM public.procedures WHERE id=p2) AND EXISTS(SELECT 1 FROM public.audit_program_items i JOIN public.audit_engagements e ON e.program_id=i.program_id WHERE e.id=eng AND i.source_procedure_id IS NULL AND i.snapshot->>'title_en'='P2');
  EXECUTE 'RESET ROLE';
  -- Below runs as the privileged SQL role: locks must hold even here.
  SELECT program_id INTO prog FROM public.audit_engagements WHERE id=eng;
  BEGIN UPDATE public.audit_log SET action='x' WHERE actor=a; INSERT INTO r VALUES (DEFAULT,'audit_log update blocked',false); EXCEPTION WHEN insufficient_privilege THEN INSERT INTO r VALUES (DEFAULT,'audit_log update blocked',true); END;
  BEGIN DELETE FROM public.audit_log WHERE actor=a; INSERT INTO r VALUES (DEFAULT,'audit_log delete blocked',false); EXCEPTION WHEN insufficient_privilege THEN INSERT INTO r VALUES (DEFAULT,'audit_log delete blocked',true); END;
  BEGIN TRUNCATE public.audit_log; INSERT INTO r VALUES (DEFAULT,'audit_log truncate blocked',false); EXCEPTION WHEN insufficient_privilege THEN INSERT INTO r VALUES (DEFAULT,'audit_log truncate blocked',true); END;
  BEGIN UPDATE public.audit_programs SET status='x' WHERE id=prog; INSERT INTO r VALUES (DEFAULT,'program update blocked',false); EXCEPTION WHEN insufficient_privilege THEN INSERT INTO r VALUES (DEFAULT,'program update blocked',true); END;
  BEGIN DELETE FROM public.audit_programs WHERE id=prog; INSERT INTO r VALUES (DEFAULT,'program delete blocked',false); EXCEPTION WHEN insufficient_privilege OR foreign_key_violation THEN INSERT INTO r VALUES (DEFAULT,'program delete blocked',true); END;
  BEGIN UPDATE public.audit_program_items SET snapshot='{}' WHERE program_id=prog; INSERT INTO r VALUES (DEFAULT,'snapshot edit blocked',false); EXCEPTION WHEN insufficient_privilege THEN INSERT INTO r VALUES (DEFAULT,'snapshot edit blocked',true); END;
  BEGIN UPDATE public.audit_program_items SET source_procedure_id=NULL, position=position+10 WHERE program_id=prog AND source_procedure_id IS NOT NULL; INSERT INTO r VALUES (DEFAULT,'disguised edit with source clear blocked',false); EXCEPTION WHEN insufficient_privilege THEN INSERT INTO r VALUES (DEFAULT,'disguised edit with source clear blocked',true); END;
  BEGIN DELETE FROM public.audit_program_items WHERE program_id=prog; INSERT INTO r VALUES (DEFAULT,'snapshot delete blocked',false); EXCEPTION WHEN insufficient_privilege THEN INSERT INTO r VALUES (DEFAULT,'snapshot delete blocked',true); END;
  BEGIN TRUNCATE public.audit_program_items CASCADE; INSERT INTO r VALUES (DEFAULT,'snapshot truncate blocked',false); EXCEPTION WHEN insufficient_privilege THEN INSERT INTO r VALUES (DEFAULT,'snapshot truncate blocked',true); END;
  BEGIN UPDATE public.procedure_versions SET snapshot='{}' WHERE procedure_id=p; INSERT INTO r VALUES (DEFAULT,'version edit blocked',false); EXCEPTION WHEN insufficient_privilege THEN INSERT INTO r VALUES (DEFAULT,'version edit blocked',true); END;
  BEGIN DELETE FROM public.procedure_versions WHERE procedure_id=p; INSERT INTO r VALUES (DEFAULT,'direct version delete blocked',false); EXCEPTION WHEN insufficient_privilege THEN INSERT INTO r VALUES (DEFAULT,'direct version delete blocked',true); END;
  BEGIN TRUNCATE public.procedure_versions; INSERT INTO r VALUES (DEFAULT,'version truncate blocked',false); EXCEPTION WHEN insufficient_privilege THEN INSERT INTO r VALUES (DEFAULT,'version truncate blocked',true); END;
  SELECT (SELECT count(*) FILTER (WHERE ok) FROM r)||'/'||(SELECT count(*) FROM r)||' | '||string_agg(CASE WHEN ok THEN 'PASS ' ELSE 'FAIL ' END||check_name,' ; ' ORDER BY n) INTO out FROM r;
  RAISE EXCEPTION 'A2 RESULT (rolled back): %', out;
END $$;

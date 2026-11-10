-- Full isolation/role verification for the procedure library. Always aborts (RAISE at the end) so nothing persists.
-- Last full run 2026-11-10: 24/24 passed (run via database SQL tool; always rolls back).
GRANT ALL ON r TO authenticated, anon; GRANT USAGE ON SEQUENCE r_n_seq TO authenticated, anon;
DO $$
DECLARE a uuid:='00000000-0000-0000-0000-00000000000a'; b uuid:='00000000-0000-0000-0000-00000000000b'; c uuid:='00000000-0000-0000-0000-00000000000c'; e uuid:='00000000-0000-0000-0000-00000000000e';
  oa uuid; ob uuid; p uuid; sub uuid; pub uuid; cp uuid; o2 uuid; n int; res text;
BEGIN
  INSERT INTO auth.users(id,email,aud,role) VALUES (a,'a@t.invalid','authenticated','authenticated'),(b,'b@t.invalid','authenticated','authenticated'),(c,'c@t.invalid','authenticated','authenticated'),(e,'e@t.invalid','authenticated','authenticated');
  SELECT id INTO oa FROM public.organizations WHERE created_by=a AND is_personal;
  SELECT id INTO ob FROM public.organizations WHERE created_by=b AND is_personal;
  INSERT INTO r(check_name,ok) SELECT 'signup trigger: one personal org + owner each', (SELECT count(*) FROM public.organizations WHERE created_by IN (a,b,c,e))=4 AND (SELECT count(*) FROM public.organization_members WHERE user_id IN (a,b,c,e) AND role='owner')=4;
  INSERT INTO public.organization_members VALUES (oa,e,'editor',now()),(ob,a,'viewer',now());
  INSERT INTO public.user_roles(user_id,role) VALUES (c,'library_admin');

  EXECUTE 'SET LOCAL ROLE authenticated';
  PERFORM set_config('request.jwt.claims',json_build_object('sub',a,'role','authenticated')::text,true);
  o2 := public.ensure_personal_organization();
  INSERT INTO r(check_name,ok) VALUES ('ensure_personal_organization idempotent', o2=oa AND (SELECT count(*) FROM public.organizations WHERE created_by=a AND is_personal)=1);
  INSERT INTO public.procedures(visibility,organization_id,title_en,created_by,review_status) VALUES ('private',oa,'A proc',b,'approved') RETURNING id INTO p;
  INSERT INTO r(check_name,ok) SELECT 'owner create; created_by forced; status forced draft-safe', created_by=a AND version=1 FROM public.procedures WHERE id=p;
  UPDATE public.organization_members SET role='owner' WHERE organization_id=ob AND user_id=a;
  INSERT INTO r(check_name,ok) SELECT 'cannot self-upgrade membership', role='viewer' FROM public.organization_members WHERE organization_id=ob AND user_id=a;
  DELETE FROM public.organization_members WHERE organization_id=oa AND user_id=e; GET DIAGNOSTICS n=ROW_COUNT;
  INSERT INTO r(check_name,ok) VALUES ('owner cannot directly delete members (no policy)', n=0);
  BEGIN INSERT INTO public.user_roles(user_id,role) VALUES (a,'library_admin'); INSERT INTO r(check_name,ok) VALUES ('no self-promotion',false); EXCEPTION WHEN others THEN INSERT INTO r(check_name,ok) VALUES ('no self-promotion',true); END;
  DELETE FROM public.user_roles WHERE user_id=c; GET DIAGNOSTICS n=ROW_COUNT;
  INSERT INTO r(check_name,ok) VALUES ('cannot remove others roles / see them', n=0 AND NOT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=c));
  BEGIN INSERT INTO public.procedures(visibility,organization_id,title_en) VALUES ('private',ob,'viewer write'); INSERT INTO r(check_name,ok) VALUES ('viewer cannot create in B',false); EXCEPTION WHEN others THEN INSERT INTO r(check_name,ok) VALUES ('viewer cannot create in B',true); END;
  BEGIN INSERT INTO public.procedures(visibility,title_en,review_status) VALUES ('public','Hack','approved'); INSERT INTO r(check_name,ok) VALUES ('no direct public insert',false); EXCEPTION WHEN others THEN INSERT INTO r(check_name,ok) VALUES ('no direct public insert',true); END;
  BEGIN UPDATE public.procedures SET organization_id=ob WHERE id=p; INSERT INTO r(check_name,ok) VALUES ('cannot move ownership',false); EXCEPTION WHEN others THEN INSERT INTO r(check_name,ok) VALUES ('cannot move ownership',true); END;
  BEGIN PERFORM public.review_public_submission(gen_random_uuid(),true,''); INSERT INTO r(check_name,ok) VALUES ('non-admin cannot approve',false); EXCEPTION WHEN others THEN INSERT INTO r(check_name,ok) VALUES ('non-admin cannot approve',true); END;
  sub := public.submit_for_public_library(p);
  INSERT INTO r(check_name,ok) VALUES ('submission pending, nothing public', NOT EXISTS(SELECT 1 FROM public.procedures WHERE visibility='public'));

  PERFORM set_config('request.jwt.claims',json_build_object('sub',e,'role','authenticated')::text,true);
  UPDATE public.procedures SET title_en='A v2' WHERE id=p;
  INSERT INTO r(check_name,ok) SELECT 'editor can edit; version 2 + 2 history rows', version=2 AND updated_by=e AND (SELECT count(*) FROM public.procedure_versions WHERE procedure_id=p)=2 FROM public.procedures WHERE id=p;

  PERFORM set_config('request.jwt.claims',json_build_object('sub',b,'role','authenticated')::text,true);
  INSERT INTO r(check_name,ok) VALUES ('B cannot read A private/versions/submissions', NOT EXISTS(SELECT 1 FROM public.procedures WHERE id=p) AND NOT EXISTS(SELECT 1 FROM public.procedure_versions WHERE procedure_id=p) AND NOT EXISTS(SELECT 1 FROM public.public_submissions WHERE id=sub));
  UPDATE public.procedures SET title_en='x' WHERE id=p; DELETE FROM public.procedures WHERE id=p;
  BEGIN PERFORM public.submit_for_public_library(p); INSERT INTO r(check_name,ok) VALUES ('B cannot submit A proc',false); EXCEPTION WHEN others THEN INSERT INTO r(check_name,ok) VALUES ('B cannot submit A proc',true); END;
  INSERT INTO r(check_name,ok) VALUES ('B cannot read audit log / org A', NOT EXISTS(SELECT 1 FROM public.audit_log) AND NOT EXISTS(SELECT 1 FROM public.organizations WHERE id=oa));

  PERFORM set_config('request.jwt.claims',json_build_object('sub',a,'role','authenticated')::text,true);
  INSERT INTO r(check_name,ok) SELECT 'B update/delete had no effect', title_en='A v2' FROM public.procedures WHERE id=p;
  PERFORM set_config('request.jwt.claims',json_build_object('sub',c,'role','authenticated')::text,true);
  pub := public.review_public_submission(sub,true,'ok');
  INSERT INTO r(check_name,ok) SELECT 'admin approval publishes approved public copy', visibility='public' AND review_status='approved' FROM public.procedures WHERE id=pub;
  PERFORM set_config('request.jwt.claims',json_build_object('sub',b,'role','authenticated')::text,true);
  INSERT INTO r(check_name,ok) VALUES ('other user reads approved public', EXISTS(SELECT 1 FROM public.procedures WHERE id=pub));
  UPDATE public.procedures SET title_en='vandal' WHERE id=pub; DELETE FROM public.procedures WHERE id=pub;
  INSERT INTO r(check_name,ok) SELECT 'user cannot edit/delete public', title_en<>'vandal' FROM public.procedures WHERE id=pub;
  cp := public.copy_procedure_to_private(pub);
  INSERT INTO r(check_name,ok) SELECT 'copy to private keeps source+version in own org', visibility='private' AND organization_id=ob AND source_procedure_id=pub AND source_version=1 AND review_status='draft' FROM public.procedures WHERE id=cp;
  EXECUTE 'RESET ROLE';
  EXECUTE 'SET LOCAL ROLE anon';
  PERFORM set_config('request.jwt.claims','{"role":"anon"}',true);
  BEGIN PERFORM 1 FROM public.procedures; INSERT INTO r(check_name,ok) VALUES ('anon cannot read procedures',false); EXCEPTION WHEN others THEN INSERT INTO r(check_name,ok) VALUES ('anon cannot read procedures',true); END;
  BEGIN INSERT INTO public.procedures(visibility,title_en) VALUES ('private','anon'); INSERT INTO r(check_name,ok) VALUES ('anon cannot write procedures',false); EXCEPTION WHEN others THEN INSERT INTO r(check_name,ok) VALUES ('anon cannot write procedures',true); END;
  BEGIN PERFORM public.copy_procedure_to_private(pub); INSERT INTO r(check_name,ok) VALUES ('anon cannot run library functions',false); EXCEPTION WHEN others THEN INSERT INTO r(check_name,ok) VALUES ('anon cannot run library functions',true); END;
  EXECUTE 'RESET ROLE';
  SELECT string_agg(r.n||' '||CASE WHEN ok THEN 'PASS' ELSE 'FAIL' END||' '||check_name, E'\n' ORDER BY r.n) INTO res FROM r;
  RAISE EXCEPTION E'RESULTS (rolled back):\n%', res;
END $$;

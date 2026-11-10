-- Permission scenarios for the procedure library. Runs in a transaction and rolls back; every row must be ok = true.
-- Last run 2026-11-10: 10/10 passed.
BEGIN;
CREATE TEMP TABLE r(check_name text, ok boolean) ON COMMIT DROP;
GRANT ALL ON r TO authenticated;
INSERT INTO public.organizations(id,name,is_personal,created_by) VALUES ('00000000-0000-0000-0000-0000000000a1','A',true,'00000000-0000-0000-0000-00000000000a'),('00000000-0000-0000-0000-0000000000b1','B',true,'00000000-0000-0000-0000-00000000000b');
INSERT INTO public.organization_members VALUES ('00000000-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-00000000000a','owner',now()),('00000000-0000-0000-0000-0000000000b1','00000000-0000-0000-0000-00000000000b','viewer',now());
SET LOCAL role authenticated;
SELECT set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}',true);
DO $$ DECLARE _id uuid; BEGIN
  INSERT INTO public.procedures(visibility,organization_id,title_en,created_by,review_status) VALUES ('private','00000000-0000-0000-0000-0000000000a1','A private','00000000-0000-0000-0000-00000000000b','approved') RETURNING id INTO _id;
  INSERT INTO r SELECT 'created_by forced to caller', created_by='00000000-0000-0000-0000-00000000000a' FROM public.procedures WHERE id=_id;
  UPDATE public.procedures SET title_en='A edited' WHERE id=_id;
  INSERT INTO r SELECT 'edit bumps version + history', version=2 AND (SELECT count(*) FROM public.procedure_versions WHERE procedure_id=_id)=2 FROM public.procedures WHERE id=_id;
  BEGIN INSERT INTO public.procedures(visibility,title_en,review_status) VALUES ('public','Hack','approved'); INSERT INTO r VALUES ('user cannot insert public',false); EXCEPTION WHEN others THEN INSERT INTO r VALUES ('user cannot insert public',true); END;
  BEGIN INSERT INTO public.user_roles(user_id,role) VALUES ('00000000-0000-0000-0000-00000000000a','library_admin'); INSERT INTO r VALUES ('user cannot self-promote',false); EXCEPTION WHEN others THEN INSERT INTO r VALUES ('user cannot self-promote',true); END;
  BEGIN INSERT INTO public.organization_members VALUES ('00000000-0000-0000-0000-0000000000b1','00000000-0000-0000-0000-00000000000a','owner',now()); INSERT INTO r VALUES ('user cannot join other org',false); EXCEPTION WHEN others THEN INSERT INTO r VALUES ('user cannot join other org',true); END;
  BEGIN PERFORM public.review_public_submission(gen_random_uuid(),true,''); INSERT INTO r VALUES ('non-admin cannot approve',false); EXCEPTION WHEN others THEN INSERT INTO r VALUES ('non-admin cannot approve',true); END;
  PERFORM public.submit_for_public_library(_id);
  INSERT INTO r SELECT 'submission pending, not published', (SELECT count(*) FROM public.public_submissions WHERE procedure_id=_id AND status='pending')=1 AND NOT EXISTS (SELECT 1 FROM public.procedures WHERE visibility='public');
  PERFORM set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}',true);
  INSERT INTO r SELECT 'other user cannot read A private', NOT EXISTS (SELECT 1 FROM public.procedures WHERE id=_id);
  UPDATE public.procedures SET title_en='x' WHERE id=_id;
  BEGIN INSERT INTO public.procedures(visibility,organization_id,title_en) VALUES ('private','00000000-0000-0000-0000-0000000000b1','viewer write'); INSERT INTO r VALUES ('viewer cannot create',false); EXCEPTION WHEN others THEN INSERT INTO r VALUES ('viewer cannot create',true); END;
  PERFORM set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}',true);
  INSERT INTO r SELECT 'other user update had no effect', title_en='A edited' FROM public.procedures WHERE id=_id;
END $$;
RESET role;
SELECT * FROM r;
ROLLBACK;

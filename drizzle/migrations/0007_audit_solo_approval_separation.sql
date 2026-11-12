-- Active: membership + confirmed Auth account, not deleted or banned. Once multiple active members exist, separation is permanently required to prevent temporary-disable bypasses.
ALTER TABLE public.organizations ADD COLUMN separation_required boolean NOT NULL DEFAULT false;
ALTER TABLE public.audit_programs ADD COLUMN prepared_by uuid;
ALTER TABLE public.audit_programs ADD COLUMN approval_type text;
ALTER TABLE public.audit_programs ADD COLUMN active_member_count integer;
ALTER TABLE public.audit_programs ADD COLUMN approval_reason text;
CREATE FUNCTION public.active_audit_member(_org uuid,_user uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT EXISTS(SELECT 1 FROM public.organization_members m JOIN auth.users u ON u.id=m.user_id WHERE m.organization_id=_org AND m.user_id=_user AND u.email_confirmed_at IS NOT NULL AND u.deleted_at IS NULL AND (u.banned_until IS NULL OR u.banned_until<=now())); $$;
CREATE FUNCTION public.audit_active_member_count(_org uuid) RETURNS integer LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT count(*)::integer FROM public.organization_members m WHERE m.organization_id=_org AND public.active_audit_member(_org,m.user_id); $$;
UPDATE public.organizations SET separation_required=true WHERE public.audit_active_member_count(id)>=2;
-- Shared transaction advisory lock serializes approvals, membership and Auth lifecycle changes.
-- Global lock avoids ordering inversions for accounts in multiple workspaces. Failures/deadlocks abort rather than bypass policy.
CREATE FUNCTION public.lock_audit_membership_policy() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 PERFORM pg_advisory_xact_lock(716024,1201);
 IF TG_TABLE_NAME='organizations' THEN
 IF OLD.separation_required AND NOT NEW.separation_required THEN RAISE EXCEPTION 'Separation cannot be disabled' USING ERRCODE='42501'; END IF; RETURN NEW; END IF;
 UPDATE public.organizations SET separation_required=true WHERE NOT separation_required AND public.audit_active_member_count(id)>=2;
 IF TG_OP='DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF;
END $$;
CREATE FUNCTION public.latch_audit_separation() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN UPDATE public.organizations SET separation_required=true WHERE NOT separation_required AND public.audit_active_member_count(id)>=2; RETURN NULL; END $$;
CREATE TRIGGER audit_membership_policy_lock BEFORE INSERT OR UPDATE OR DELETE ON public.organization_members FOR EACH ROW EXECUTE FUNCTION public.lock_audit_membership_policy();
CREATE TRIGGER audit_membership_policy_latch AFTER INSERT OR UPDATE OR DELETE ON public.organization_members FOR EACH ROW EXECUTE FUNCTION public.latch_audit_separation();
CREATE TRIGGER audit_account_policy_lock BEFORE INSERT OR UPDATE OR DELETE ON auth.users FOR EACH ROW EXECUTE FUNCTION public.lock_audit_membership_policy();
CREATE TRIGGER audit_account_policy_latch AFTER INSERT OR UPDATE OR DELETE ON auth.users FOR EACH ROW EXECUTE FUNCTION public.latch_audit_separation();
CREATE TRIGGER audit_separation_cannot_reset BEFORE UPDATE OF separation_required ON public.organizations FOR EACH ROW EXECUTE FUNCTION public.lock_audit_membership_policy();
CREATE OR REPLACE FUNCTION public.can_edit_org(_org uuid,_user uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT public.active_audit_member(_org,_user) AND (EXISTS(SELECT 1 FROM public.organization_members WHERE organization_id=_org AND user_id=_user AND role IN ('owner','editor')) OR public.audit_active_member_count(_org)=1); $$;
-- Immutable prepared request supplies trustworthy preparer identity; never accept a client-provided preparer ID.
CREATE TABLE public.audit_program_requests(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),organization_id uuid NOT NULL REFERENCES public.organizations(id),prepared_by uuid NOT NULL,prepared_at timestamptz NOT NULL DEFAULT now(),scope jsonb NOT NULL,procedure_ids uuid[] NOT NULL,procedure_versions jsonb NOT NULL,confirm_unreviewed boolean NOT NULL,title text NOT NULL,idempotency_key uuid NOT NULL,UNIQUE(organization_id,idempotency_key));
GRANT SELECT ON public.audit_program_requests TO authenticated;
GRANT ALL ON public.audit_program_requests TO service_role;
ALTER TABLE public.audit_program_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members read prepared programs" ON public.audit_program_requests FOR SELECT TO authenticated USING(public.is_org_member(organization_id,auth.uid()));
CREATE TRIGGER audit_program_request_immutable BEFORE UPDATE OR DELETE ON public.audit_program_requests FOR EACH ROW EXECUTE FUNCTION public.reject_immutable_change();
CREATE TRIGGER audit_program_request_no_truncate BEFORE TRUNCATE ON public.audit_program_requests FOR EACH STATEMENT EXECUTE FUNCTION public.reject_immutable_change();
CREATE FUNCTION public.audit_approval_policy(_org uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE n integer; locked boolean; BEGIN
 IF NOT public.is_org_member(_org,auth.uid()) THEN RAISE EXCEPTION 'Workspace access denied' USING ERRCODE='42501'; END IF;
 n:=public.audit_active_member_count(_org); SELECT separation_required INTO locked FROM public.organizations WHERE id=_org;
 RETURN jsonb_build_object('active_count',n,'separation_required',locked OR n>=2,'can_edit',public.can_edit_org(_org,auth.uid()),'solo_exception',n=1 AND NOT locked);
END $$;
CREATE FUNCTION public.prepare_audit_program(_org uuid,_scope jsonb,_procedure_ids uuid[],_idempotency_key uuid,_confirm_unreviewed boolean,_title text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE p public.procedures; pid uuid; versions jsonb:='{}'; existing uuid; BEGIN
 IF current_setting('transaction_isolation')<>'read committed' THEN RAISE EXCEPTION 'Approval requires read committed isolation'; END IF;
 PERFORM pg_advisory_xact_lock(716024,1201);
 IF auth.uid() IS NULL OR NOT public.can_edit_org(_org,auth.uid()) THEN RAISE EXCEPTION 'Workspace edit access denied' USING ERRCODE='42501'; END IF;
 SELECT id INTO existing FROM public.audit_program_requests WHERE organization_id=_org AND idempotency_key=_idempotency_key AND prepared_by=auth.uid(); IF existing IS NOT NULL THEN RETURN existing; END IF;
 IF _idempotency_key IS NULL OR coalesce(array_length(_procedure_ids,1),0) NOT BETWEEN 1 AND 100 OR (SELECT count(DISTINCT x) FROM unnest(_procedure_ids) x)<>array_length(_procedure_ids,1) THEN RAISE EXCEPTION 'Select 1 to 100 unique procedures and a request key'; END IF;
 FOREACH pid IN ARRAY _procedure_ids LOOP
 SELECT * INTO p FROM public.procedures WHERE id=pid AND ((visibility='public' AND review_status='approved') OR (visibility='private' AND organization_id=_org AND review_status<>'retired')) FOR SHARE;
 IF p.id IS NULL THEN RAISE EXCEPTION 'Procedure unavailable'; END IF;
 IF p.visibility='private' AND p.review_status<>'approved' AND NOT coalesce(_confirm_unreviewed,false) THEN RAISE EXCEPTION 'Unreviewed private procedures need explicit confirmation'; END IF;
 versions:=versions||jsonb_build_object(pid::text,p.version);
 END LOOP;
 INSERT INTO public.audit_program_requests(organization_id,prepared_by,scope,procedure_ids,procedure_versions,confirm_unreviewed,title,idempotency_key) VALUES(_org,auth.uid(),coalesce(_scope,'{}'),_procedure_ids,versions,coalesce(_confirm_unreviewed,false),left(btrim(coalesce(_title,'')),200),_idempotency_key) RETURNING id INTO existing;
 INSERT INTO public.audit_log(actor,action,table_name,row_id,details) VALUES(auth.uid(),'prepare_program','audit_program_requests',existing,jsonb_build_object('organization',_org)); RETURN existing;
END $$;
CREATE OR REPLACE FUNCTION public.approve_audit_program(_org uuid,_scope jsonb,_procedure_ids uuid[],_idempotency_key uuid,_confirm_unreviewed boolean,_title text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE uid uuid:=auth.uid(); prog uuid; eng uuid; p public.procedures; pid uuid; pos integer; req public.audit_program_requests; n integer; separation boolean; kind text; reason text;
BEGIN
 IF current_setting('transaction_isolation')<>'read committed' THEN RAISE EXCEPTION 'Approval requires read committed isolation'; END IF;
 PERFORM pg_advisory_xact_lock(716024,1201);
 IF uid IS NULL OR NOT public.can_edit_org(_org,uid) THEN RAISE EXCEPTION 'Workspace edit access denied' USING ERRCODE='42501'; END IF;
 IF _idempotency_key IS NULL THEN RAISE EXCEPTION 'Missing request key'; END IF;
 SELECT e.id INTO eng FROM public.audit_programs ap JOIN public.audit_engagements e ON e.program_id=ap.id WHERE ap.organization_id=_org AND ap.idempotency_key=_idempotency_key; IF eng IS NOT NULL THEN RETURN eng; END IF;
 SELECT * INTO req FROM public.audit_program_requests WHERE organization_id=_org AND idempotency_key=_idempotency_key;
 IF req.id IS NULL THEN PERFORM public.prepare_audit_program(_org,_scope,_procedure_ids,_idempotency_key,_confirm_unreviewed,_title); SELECT * INTO req FROM public.audit_program_requests WHERE organization_id=_org AND idempotency_key=_idempotency_key; END IF;
 n:=public.audit_active_member_count(_org); SELECT separation_required INTO separation FROM public.organizations WHERE id=_org;
 IF req.prepared_by=uid AND (n<>1 OR separation) THEN RAISE EXCEPTION 'A different authorized member must approve this program; self-approval is not allowed' USING ERRCODE='42501'; END IF;
 kind:=CASE WHEN req.prepared_by=uid THEN 'self_approval' ELSE 'independent_member_approval' END;
 reason:=CASE WHEN req.prepared_by=uid THEN 'solo_practitioner_exception' ELSE 'different_authorized_member' END;
 INSERT INTO public.audit_programs(organization_id,scope,idempotency_key,approved_by,prepared_by,approval_type,active_member_count,approval_reason) VALUES(_org,req.scope,_idempotency_key,uid,req.prepared_by,kind,n,reason) RETURNING id INTO prog;
 FOR pid,pos IN SELECT x,o FROM unnest(req.procedure_ids) WITH ORDINALITY t(x,o) LOOP
 SELECT * INTO p FROM public.procedures WHERE id=pid AND ((visibility='public' AND review_status='approved') OR (visibility='private' AND organization_id=_org AND review_status<>'retired')) FOR SHARE;
 IF p.id IS NULL THEN RAISE EXCEPTION 'Procedure unavailable'; END IF;
 IF p.version IS DISTINCT FROM (req.procedure_versions->>pid::text)::integer THEN RAISE EXCEPTION 'Procedure version changed; prepare a new request'; END IF;
 IF p.visibility='private' AND p.review_status<>'approved' AND NOT req.confirm_unreviewed THEN RAISE EXCEPTION 'Unreviewed private procedures need explicit confirmation'; END IF;
 INSERT INTO public.audit_program_items(program_id,position,source_procedure_id,source_visibility,source_version,source_review_status,snapshot) VALUES(prog,pos,p.id,p.visibility,p.version,p.review_status,jsonb_build_object('title_en',p.title_en,'title_ar',p.title_ar,'objective_en',p.objective_en,'objective_ar',p.objective_ar,'evidence_en',p.evidence_en,'evidence_ar',p.evidence_ar,'steps',p.steps,'risks',p.risks,'domain',p.domain,'process',p.process,'sector',p.sector,'test_type',p.test_type,'source_type',p.source_type,'source_reference',p.source_reference,'license_name',p.license_name,'license_notes',p.license_notes));
 END LOOP;
 INSERT INTO public.audit_engagements(organization_id,program_id,title,created_by,updated_by) VALUES(_org,prog,req.title,req.prepared_by,uid) RETURNING id INTO eng;
 INSERT INTO public.audit_log(actor,action,table_name,row_id,details) VALUES(uid,'approve_program','audit_programs',prog,jsonb_build_object('engagement',eng,'items',array_length(req.procedure_ids,1),'approval_type',kind,'reason',reason,'prepared_by',req.prepared_by,'approved_by',uid,'approved_at',now(),'active_member_count',n));
 RETURN eng;
END $$;
REVOKE ALL ON FUNCTION public.active_audit_member(uuid,uuid),public.audit_active_member_count(uuid),public.lock_audit_membership_policy(),public.latch_audit_separation(),public.audit_approval_policy(uuid),public.prepare_audit_program(uuid,jsonb,uuid[],uuid,boolean,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.audit_approval_policy(uuid),public.prepare_audit_program(uuid,jsonb,uuid[],uuid,boolean,text) TO authenticated,service_role;
-- Existing grants/RLS/public publishing unchanged. Old approvals remain untouched (new metadata NULL = not recorded).
-- Rollback via reviewed forward migration: restore prior can_edit_org and approve_audit_program definitions;
-- remove ONLY audit_membership_policy_lock/latch on organization_members, audit_account_policy_lock/latch on auth.users,
-- and audit_separation_cannot_reset on organizations. Retain requests and historical metadata; never remove A2 locks.
-- Restoring multi-member self-approval weakens this policy and requires explicit owner approval.
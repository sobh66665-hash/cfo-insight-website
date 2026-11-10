CREATE TYPE public.app_role AS ENUM ('library_admin', 'library_reviewer');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE TABLE public.organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 160),
  is_personal boolean NOT NULL DEFAULT false,
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX organizations_one_personal ON public.organizations(created_by) WHERE is_personal;
GRANT SELECT ON public.organizations TO authenticated;
GRANT ALL ON public.organizations TO service_role;
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.organization_members (
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  role text NOT NULL CHECK (role IN ('owner', 'editor', 'viewer')),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (organization_id, user_id)
);
CREATE INDEX organization_members_user_idx ON public.organization_members(user_id);
GRANT SELECT ON public.organization_members TO authenticated;
GRANT ALL ON public.organization_members TO service_role;
ALTER TABLE public.organization_members ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_org_member(_org uuid, _user uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.organization_members WHERE organization_id = _org AND user_id = _user)
$$;
CREATE OR REPLACE FUNCTION public.can_edit_org(_org uuid, _user uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.organization_members WHERE organization_id = _org AND user_id = _user AND role IN ('owner','editor'))
$$;

CREATE POLICY "Members read their organizations" ON public.organizations FOR SELECT TO authenticated USING (public.is_org_member(id, auth.uid()));
CREATE POLICY "Members read own memberships" ON public.organization_members FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.ensure_personal_organization()
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); _org uuid;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT id INTO _org FROM public.organizations WHERE created_by = _uid AND is_personal;
  IF _org IS NULL THEN
    INSERT INTO public.organizations(name, is_personal, created_by) VALUES ('Personal workspace', true, _uid) RETURNING id INTO _org;
    INSERT INTO public.organization_members(organization_id, user_id, role) VALUES (_org, _uid, 'owner');
  END IF;
  RETURN _org;
END $$;
REVOKE EXECUTE ON FUNCTION public.ensure_personal_organization() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.ensure_personal_organization() TO authenticated;

CREATE TABLE public.procedures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visibility text NOT NULL CHECK (visibility IN ('public', 'private')),
  organization_id uuid REFERENCES public.organizations(id) ON DELETE CASCADE,
  title_en text NOT NULL CHECK (char_length(title_en) BETWEEN 3 AND 200),
  title_ar text NOT NULL DEFAULT '' CHECK (char_length(title_ar) <= 200),
  objective_en text NOT NULL DEFAULT '' CHECK (char_length(objective_en) <= 2000),
  objective_ar text NOT NULL DEFAULT '' CHECK (char_length(objective_ar) <= 2000),
  evidence_en text NOT NULL DEFAULT '' CHECK (char_length(evidence_en) <= 2000),
  evidence_ar text NOT NULL DEFAULT '' CHECK (char_length(evidence_ar) <= 2000),
  steps jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(steps) = 'array' AND jsonb_array_length(steps) <= 50),
  risks jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(risks) = 'array' AND jsonb_array_length(risks) <= 30),
  domain text NOT NULL DEFAULT '',
  process text NOT NULL DEFAULT '',
  sector text NOT NULL DEFAULT '',
  test_type text NOT NULL DEFAULT '',
  source_type text NOT NULL DEFAULT 'original' CHECK (source_type IN ('original', 'derived', 'licensed')),
  source_reference text NOT NULL DEFAULT '' CHECK (char_length(source_reference) <= 500),
  source_procedure_id uuid REFERENCES public.procedures(id) ON DELETE SET NULL,
  source_version integer,
  license_name text NOT NULL DEFAULT '' CHECK (char_length(license_name) <= 200),
  license_notes text NOT NULL DEFAULT '' CHECK (char_length(license_notes) <= 1000),
  review_status text NOT NULL DEFAULT 'draft' CHECK (review_status IN ('draft', 'in_review', 'approved', 'retired')),
  version integer NOT NULL DEFAULT 1 CHECK (version >= 1),
  created_by uuid NOT NULL DEFAULT auth.uid(),
  updated_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT procedures_owner_matches_visibility CHECK ((visibility = 'public' AND organization_id IS NULL) OR (visibility = 'private' AND organization_id IS NOT NULL))
);
CREATE INDEX procedures_visibility_status_idx ON public.procedures(visibility, review_status);
CREATE INDEX procedures_org_idx ON public.procedures(organization_id);
CREATE INDEX procedures_source_idx ON public.procedures(source_procedure_id);
CREATE INDEX procedures_filters_idx ON public.procedures(domain, process, sector, test_type);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.procedures TO authenticated;
GRANT ALL ON public.procedures TO service_role;
ALTER TABLE public.procedures ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read approved public procedures" ON public.procedures FOR SELECT TO authenticated USING (visibility = 'public' AND review_status = 'approved');
CREATE POLICY "Admins read all public procedures" ON public.procedures FOR SELECT TO authenticated USING (visibility = 'public' AND public.has_role(auth.uid(), 'library_admin'));
CREATE POLICY "Members read private procedures" ON public.procedures FOR SELECT TO authenticated USING (visibility = 'private' AND public.is_org_member(organization_id, auth.uid()));
CREATE POLICY "Editors create private procedures" ON public.procedures FOR INSERT TO authenticated WITH CHECK (visibility = 'private' AND public.can_edit_org(organization_id, auth.uid()));
CREATE POLICY "Editors update private procedures" ON public.procedures FOR UPDATE TO authenticated USING (visibility = 'private' AND public.can_edit_org(organization_id, auth.uid())) WITH CHECK (visibility = 'private' AND public.can_edit_org(organization_id, auth.uid()));
CREATE POLICY "Editors delete private procedures" ON public.procedures FOR DELETE TO authenticated USING (visibility = 'private' AND public.can_edit_org(organization_id, auth.uid()));

CREATE TABLE public.procedure_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  procedure_id uuid NOT NULL REFERENCES public.procedures(id) ON DELETE CASCADE,
  version integer NOT NULL,
  snapshot jsonb NOT NULL,
  changed_by uuid,
  changed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (procedure_id, version)
);
GRANT SELECT ON public.procedure_versions TO authenticated;
GRANT ALL ON public.procedure_versions TO service_role;
ALTER TABLE public.procedure_versions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read versions of readable procedures" ON public.procedure_versions FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.procedures p WHERE p.id = procedure_id));

CREATE TABLE public.audit_log (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor uuid,
  action text NOT NULL,
  table_name text NOT NULL,
  row_id uuid,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_log_row_idx ON public.audit_log(table_name, row_id);
GRANT SELECT ON public.audit_log TO authenticated;
GRANT ALL ON public.audit_log TO service_role;
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read audit log" ON public.audit_log FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'library_admin'));

CREATE OR REPLACE FUNCTION public.procedures_guard()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF auth.uid() IS NOT NULL THEN NEW.created_by := auth.uid(); END IF;
    NEW.updated_by := NEW.created_by;
    NEW.version := 1;
    NEW.created_at := now(); NEW.updated_at := now();
    IF NEW.visibility = 'private' AND NEW.review_status NOT IN ('draft','approved','retired') THEN NEW.review_status := 'draft'; END IF;
  ELSE
    IF NEW.visibility IS DISTINCT FROM OLD.visibility OR NEW.organization_id IS DISTINCT FROM OLD.organization_id OR NEW.created_by IS DISTINCT FROM OLD.created_by OR NEW.source_procedure_id IS DISTINCT FROM OLD.source_procedure_id OR NEW.source_version IS DISTINCT FROM OLD.source_version THEN
      RAISE EXCEPTION 'Ownership and source fields cannot be changed';
    END IF;
    NEW.version := OLD.version + 1;
    NEW.updated_by := auth.uid();
    NEW.updated_at := now();
    NEW.created_at := OLD.created_at;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER procedures_guard BEFORE INSERT OR UPDATE ON public.procedures FOR EACH ROW EXECUTE FUNCTION public.procedures_guard();

CREATE OR REPLACE FUNCTION public.procedures_history()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    INSERT INTO public.audit_log(actor, action, table_name, row_id, details) VALUES (auth.uid(), 'delete', 'procedures', OLD.id, jsonb_build_object('version', OLD.version, 'visibility', OLD.visibility));
    RETURN OLD;
  END IF;
  INSERT INTO public.procedure_versions(procedure_id, version, snapshot, changed_by) VALUES (NEW.id, NEW.version, to_jsonb(NEW), auth.uid());
  INSERT INTO public.audit_log(actor, action, table_name, row_id, details) VALUES (auth.uid(), lower(TG_OP), 'procedures', NEW.id, jsonb_build_object('version', NEW.version, 'visibility', NEW.visibility));
  RETURN NEW;
END $$;
CREATE TRIGGER procedures_history AFTER INSERT OR UPDATE OR DELETE ON public.procedures FOR EACH ROW EXECUTE FUNCTION public.procedures_history();

CREATE TABLE public.public_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  procedure_id uuid NOT NULL REFERENCES public.procedures(id) ON DELETE CASCADE,
  target_procedure_id uuid REFERENCES public.procedures(id) ON DELETE SET NULL,
  proposed_snapshot jsonb NOT NULL,
  submitted_by uuid NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewer_id uuid,
  reviewer_note text NOT NULL DEFAULT '' CHECK (char_length(reviewer_note) <= 1000),
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz
);
CREATE INDEX public_submissions_status_idx ON public.public_submissions(status);
CREATE INDEX public_submissions_submitter_idx ON public.public_submissions(submitted_by);
GRANT SELECT ON public.public_submissions TO authenticated;
GRANT ALL ON public.public_submissions TO service_role;
ALTER TABLE public.public_submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Submitters read own submissions" ON public.public_submissions FOR SELECT TO authenticated USING (submitted_by = auth.uid());
CREATE POLICY "Reviewers read all submissions" ON public.public_submissions FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'library_admin') OR public.has_role(auth.uid(), 'library_reviewer'));

CREATE OR REPLACE FUNCTION public.submit_for_public_library(_procedure_id uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _p public.procedures; _id uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT * INTO _p FROM public.procedures WHERE id = _procedure_id AND visibility = 'private';
  IF _p.id IS NULL OR NOT public.can_edit_org(_p.organization_id, auth.uid()) THEN RAISE EXCEPTION 'Procedure not found'; END IF;
  IF EXISTS (SELECT 1 FROM public.public_submissions WHERE procedure_id = _procedure_id AND status = 'pending') THEN RAISE EXCEPTION 'A submission is already pending'; END IF;
  INSERT INTO public.public_submissions(procedure_id, target_procedure_id, proposed_snapshot, submitted_by)
  VALUES (_p.id, CASE WHEN _p.source_procedure_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.procedures s WHERE s.id = _p.source_procedure_id AND s.visibility = 'public') THEN _p.source_procedure_id END, to_jsonb(_p), auth.uid())
  RETURNING id INTO _id;
  INSERT INTO public.audit_log(actor, action, table_name, row_id) VALUES (auth.uid(), 'submit', 'public_submissions', _id);
  RETURN _id;
END $$;

CREATE OR REPLACE FUNCTION public.review_public_submission(_submission_id uuid, _approve boolean, _note text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _s public.public_submissions; _snap jsonb; _target uuid;
BEGIN
  IF NOT public.has_role(auth.uid(), 'library_admin') THEN RAISE EXCEPTION 'Only library administrators can review submissions'; END IF;
  SELECT * INTO _s FROM public.public_submissions WHERE id = _submission_id AND status = 'pending' FOR UPDATE;
  IF _s.id IS NULL THEN RAISE EXCEPTION 'Submission not found or already reviewed'; END IF;
  _snap := _s.proposed_snapshot;
  IF _approve THEN
    IF _s.target_procedure_id IS NOT NULL THEN
      UPDATE public.procedures SET title_en = _snap->>'title_en', title_ar = _snap->>'title_ar', objective_en = _snap->>'objective_en', objective_ar = _snap->>'objective_ar', evidence_en = _snap->>'evidence_en', evidence_ar = _snap->>'evidence_ar', steps = _snap->'steps', risks = _snap->'risks', domain = _snap->>'domain', process = _snap->>'process', sector = _snap->>'sector', test_type = _snap->>'test_type', source_type = _snap->>'source_type', source_reference = _snap->>'source_reference', license_name = _snap->>'license_name', license_notes = _snap->>'license_notes', review_status = 'approved'
      WHERE id = _s.target_procedure_id RETURNING id INTO _target;
    END IF;
    IF _target IS NULL THEN
      INSERT INTO public.procedures(visibility, title_en, title_ar, objective_en, objective_ar, evidence_en, evidence_ar, steps, risks, domain, process, sector, test_type, source_type, source_reference, license_name, license_notes, review_status, created_by)
      VALUES ('public', _snap->>'title_en', _snap->>'title_ar', _snap->>'objective_en', _snap->>'objective_ar', _snap->>'evidence_en', _snap->>'evidence_ar', _snap->'steps', _snap->'risks', _snap->>'domain', _snap->>'process', _snap->>'sector', _snap->>'test_type', _snap->>'source_type', _snap->>'source_reference', _snap->>'license_name', _snap->>'license_notes', 'approved', auth.uid())
      RETURNING id INTO _target;
    END IF;
  END IF;
  UPDATE public.public_submissions SET status = CASE WHEN _approve THEN 'approved' ELSE 'rejected' END, reviewer_id = auth.uid(), reviewer_note = left(coalesce(_note, ''), 1000), reviewed_at = now(), target_procedure_id = coalesce(_target, target_procedure_id) WHERE id = _s.id;
  INSERT INTO public.audit_log(actor, action, table_name, row_id, details) VALUES (auth.uid(), CASE WHEN _approve THEN 'approve' ELSE 'reject' END, 'public_submissions', _s.id, jsonb_build_object('published_procedure', _target));
  RETURN _target;
END $$;

CREATE OR REPLACE FUNCTION public.copy_procedure_to_private(_procedure_id uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _p public.procedures; _org uuid; _id uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT * INTO _p FROM public.procedures WHERE id = _procedure_id AND visibility = 'public' AND review_status = 'approved';
  IF _p.id IS NULL THEN RAISE EXCEPTION 'Public procedure not found'; END IF;
  _org := public.ensure_personal_organization();
  INSERT INTO public.procedures(visibility, organization_id, title_en, title_ar, objective_en, objective_ar, evidence_en, evidence_ar, steps, risks, domain, process, sector, test_type, source_type, source_reference, source_procedure_id, source_version, license_name, license_notes, review_status)
  VALUES ('private', _org, _p.title_en, _p.title_ar, _p.objective_en, _p.objective_ar, _p.evidence_en, _p.evidence_ar, _p.steps, _p.risks, _p.domain, _p.process, _p.sector, _p.test_type, 'derived', _p.source_reference, _p.id, _p.version, _p.license_name, _p.license_notes, 'draft')
  RETURNING id INTO _id;
  RETURN _id;
END $$;

REVOKE EXECUTE ON FUNCTION public.submit_for_public_library(uuid), public.review_public_submission(uuid, boolean, text), public.copy_procedure_to_private(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.submit_for_public_library(uuid), public.review_public_submission(uuid, boolean, text), public.copy_procedure_to_private(uuid) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.procedures_guard(), public.procedures_history() FROM public, anon, authenticated;
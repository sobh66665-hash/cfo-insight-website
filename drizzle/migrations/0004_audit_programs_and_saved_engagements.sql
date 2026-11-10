CREATE TABLE public.audit_clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  legal_name text NOT NULL CHECK (length(btrim(legal_name)) BETWEEN 2 AND 300),
  registration_no text NOT NULL DEFAULT '',
  tax_id text NOT NULL DEFAULT '',
  industry text NOT NULL DEFAULT '',
  country text NOT NULL DEFAULT '',
  address text NOT NULL DEFAULT '',
  contacts jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_by uuid NOT NULL,
  updated_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_clients_org_idx ON public.audit_clients(organization_id, lower(legal_name));

CREATE TABLE public.audit_programs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  scope jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'approved' CHECK (status IN ('approved')),
  idempotency_key uuid NOT NULL,
  approved_by uuid NOT NULL,
  approved_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organization_id, idempotency_key)
);

CREATE TABLE public.audit_program_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id uuid NOT NULL REFERENCES public.audit_programs(id) ON DELETE CASCADE,
  position integer NOT NULL,
  source_procedure_id uuid REFERENCES public.procedures(id) ON DELETE SET NULL,
  source_visibility text NOT NULL CHECK (source_visibility IN ('public','private')),
  source_version integer NOT NULL,
  source_review_status text NOT NULL,
  snapshot jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (program_id, position)
);

CREATE TABLE public.audit_engagements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  program_id uuid NOT NULL UNIQUE REFERENCES public.audit_programs(id),
  client_id uuid REFERENCES public.audit_clients(id),
  title text NOT NULL DEFAULT '',
  engagement_type text CHECK (engagement_type IN ('external','internal')),
  period_start date,
  period_end date,
  reporting_currency text NOT NULL DEFAULT '',
  lead text NOT NULL DEFAULT '',
  team jsonb NOT NULL DEFAULT '[]'::jsonb,
  key_dates jsonb NOT NULL DEFAULT '{}'::jsonb,
  objectives text NOT NULL DEFAULT '',
  scope_notes text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','active')),
  created_by uuid NOT NULL,
  updated_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  CHECK (period_start IS NULL OR period_end IS NULL OR period_end > period_start)
);
CREATE INDEX audit_engagements_org_idx ON public.audit_engagements(organization_id, updated_at DESC);

GRANT SELECT ON public.audit_clients, public.audit_programs, public.audit_program_items, public.audit_engagements TO authenticated;
GRANT ALL ON public.audit_clients, public.audit_programs, public.audit_program_items, public.audit_engagements TO service_role;
REVOKE ALL ON public.audit_clients, public.audit_programs, public.audit_program_items, public.audit_engagements FROM anon;

ALTER TABLE public.audit_clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_program_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_engagements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members read clients" ON public.audit_clients FOR SELECT TO authenticated USING (public.is_org_member(organization_id, auth.uid()));
CREATE POLICY "Members read programs" ON public.audit_programs FOR SELECT TO authenticated USING (public.is_org_member(organization_id, auth.uid()));
CREATE POLICY "Members read program items" ON public.audit_program_items FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.audit_programs p WHERE p.id = program_id AND public.is_org_member(p.organization_id, auth.uid())));
CREATE POLICY "Members read engagements" ON public.audit_engagements FOR SELECT TO authenticated USING (public.is_org_member(organization_id, auth.uid()));

CREATE OR REPLACE FUNCTION public.approve_audit_program(_org uuid, _scope jsonb, _procedure_ids uuid[], _idempotency_key uuid, _confirm_unreviewed boolean, _title text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE _uid uuid := auth.uid(); _prog uuid; _eng uuid; _p public.procedures; _pid uuid; _pos int;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF NOT public.can_edit_org(_org, _uid) THEN RAISE EXCEPTION 'You cannot create audit files in this workspace'; END IF;
  IF _idempotency_key IS NULL THEN RAISE EXCEPTION 'Missing request key'; END IF;
  SELECT e.id INTO _eng FROM public.audit_programs p JOIN public.audit_engagements e ON e.program_id = p.id WHERE p.organization_id = _org AND p.idempotency_key = _idempotency_key;
  IF _eng IS NOT NULL THEN RETURN _eng; END IF;
  IF coalesce(array_length(_procedure_ids, 1), 0) NOT BETWEEN 1 AND 100 THEN RAISE EXCEPTION 'Select between 1 and 100 procedures'; END IF;
  IF (SELECT count(DISTINCT x) FROM unnest(_procedure_ids) x) <> array_length(_procedure_ids, 1) THEN RAISE EXCEPTION 'Duplicate procedures selected'; END IF;
  INSERT INTO public.audit_programs(organization_id, scope, idempotency_key, approved_by)
  VALUES (_org, coalesce(_scope, '{}'::jsonb), _idempotency_key, _uid)
  ON CONFLICT (organization_id, idempotency_key) DO NOTHING RETURNING id INTO _prog;
  IF _prog IS NULL THEN
    SELECT e.id INTO _eng FROM public.audit_programs p JOIN public.audit_engagements e ON e.program_id = p.id WHERE p.organization_id = _org AND p.idempotency_key = _idempotency_key;
    RETURN _eng;
  END IF;
  FOR _pid, _pos IN SELECT x, o FROM unnest(_procedure_ids) WITH ORDINALITY AS t(x, o) LOOP
    SELECT * INTO _p FROM public.procedures WHERE id = _pid AND ((visibility = 'public' AND review_status = 'approved') OR (visibility = 'private' AND organization_id = _org AND review_status <> 'retired'));
    IF _p.id IS NULL THEN RAISE EXCEPTION 'A selected procedure is not available to this workspace'; END IF;
    IF _p.visibility = 'private' AND _p.review_status <> 'approved' AND NOT coalesce(_confirm_unreviewed, false) THEN RAISE EXCEPTION 'Unreviewed private procedures need explicit confirmation'; END IF;
    INSERT INTO public.audit_program_items(program_id, position, source_procedure_id, source_visibility, source_version, source_review_status, snapshot)
    VALUES (_prog, _pos, _p.id, _p.visibility, _p.version, _p.review_status, jsonb_build_object('title_en', _p.title_en, 'title_ar', _p.title_ar, 'objective_en', _p.objective_en, 'objective_ar', _p.objective_ar, 'evidence_en', _p.evidence_en, 'evidence_ar', _p.evidence_ar, 'steps', _p.steps, 'risks', _p.risks, 'domain', _p.domain, 'process', _p.process, 'sector', _p.sector, 'test_type', _p.test_type, 'source_type', _p.source_type, 'source_reference', _p.source_reference, 'license_name', _p.license_name, 'license_notes', _p.license_notes));
  END LOOP;
  INSERT INTO public.audit_engagements(organization_id, program_id, title, created_by, updated_by)
  VALUES (_org, _prog, left(btrim(coalesce(_title, '')), 200), _uid, _uid) RETURNING id INTO _eng;
  INSERT INTO public.audit_log(actor, action, table_name, row_id, details) VALUES (_uid, 'approve_program', 'audit_programs', _prog, jsonb_build_object('engagement', _eng, 'items', array_length(_procedure_ids, 1)));
  RETURN _eng;
END $$;

CREATE OR REPLACE FUNCTION public.save_audit_client(_org uuid, _client_id uuid, _data jsonb)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE _uid uuid := auth.uid(); _id uuid; _name text := btrim(coalesce(_data->>'legal_name', ''));
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF NOT public.can_edit_org(_org, _uid) THEN RAISE EXCEPTION 'You cannot edit clients in this workspace'; END IF;
  IF length(_name) NOT BETWEEN 2 AND 300 THEN RAISE EXCEPTION 'Client legal name must be 2 to 300 characters'; END IF;
  IF jsonb_typeof(coalesce(_data->'contacts', '[]'::jsonb)) <> 'array' OR jsonb_array_length(coalesce(_data->'contacts', '[]'::jsonb)) > 10 THEN RAISE EXCEPTION 'Up to 10 contacts'; END IF;
  IF _client_id IS NULL THEN
    INSERT INTO public.audit_clients(organization_id, legal_name, registration_no, tax_id, industry, country, address, contacts, created_by, updated_by)
    VALUES (_org, _name, left(coalesce(_data->>'registration_no',''),100), left(coalesce(_data->>'tax_id',''),100), left(coalesce(_data->>'industry',''),100), left(coalesce(_data->>'country',''),100), left(coalesce(_data->>'address',''),500), coalesce(_data->'contacts','[]'::jsonb), _uid, _uid)
    RETURNING id INTO _id;
  ELSE
    UPDATE public.audit_clients SET legal_name = _name, registration_no = left(coalesce(_data->>'registration_no',''),100), tax_id = left(coalesce(_data->>'tax_id',''),100), industry = left(coalesce(_data->>'industry',''),100), country = left(coalesce(_data->>'country',''),100), address = left(coalesce(_data->>'address',''),500), contacts = coalesce(_data->'contacts','[]'::jsonb), updated_by = _uid, updated_at = now()
    WHERE id = _client_id AND organization_id = _org RETURNING id INTO _id;
    IF _id IS NULL THEN RAISE EXCEPTION 'Client not found in this workspace'; END IF;
  END IF;
  INSERT INTO public.audit_log(actor, action, table_name, row_id) VALUES (_uid, CASE WHEN _client_id IS NULL THEN 'insert' ELSE 'update' END, 'audit_clients', _id);
  RETURN _id;
END $$;

CREATE OR REPLACE FUNCTION public.save_audit_engagement(_engagement_id uuid, _data jsonb, _complete boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE _uid uuid := auth.uid(); _e public.audit_engagements; _client uuid;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT * INTO _e FROM public.audit_engagements WHERE id = _engagement_id FOR UPDATE;
  IF _e.id IS NULL OR NOT public.can_edit_org(_e.organization_id, _uid) THEN RAISE EXCEPTION 'Audit file not found'; END IF;
  _client := nullif(_data->>'client_id', '')::uuid;
  IF _client IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.audit_clients WHERE id = _client AND organization_id = _e.organization_id) THEN RAISE EXCEPTION 'Client not found in this workspace'; END IF;
  IF jsonb_typeof(coalesce(_data->'team', '[]'::jsonb)) <> 'array' OR jsonb_typeof(coalesce(_data->'key_dates', '{}'::jsonb)) <> 'object' THEN RAISE EXCEPTION 'Invalid team or key dates'; END IF;
  UPDATE public.audit_engagements SET
    client_id = _client,
    title = left(btrim(coalesce(_data->>'title','')),200),
    engagement_type = nullif(_data->>'engagement_type',''),
    period_start = nullif(_data->>'period_start','')::date,
    period_end = nullif(_data->>'period_end','')::date,
    reporting_currency = left(coalesce(_data->>'reporting_currency',''),10),
    lead = left(coalesce(_data->>'lead',''),200),
    team = coalesce(_data->'team','[]'::jsonb),
    key_dates = coalesce(_data->'key_dates','{}'::jsonb),
    objectives = left(coalesce(_data->>'objectives',''),4000),
    scope_notes = left(coalesce(_data->>'scope_notes',''),4000),
    updated_by = _uid, updated_at = now()
  WHERE id = _engagement_id RETURNING * INTO _e;
  IF coalesce(_complete, false) THEN
    IF _e.client_id IS NULL OR length(_e.title) < 3 OR _e.engagement_type IS NULL OR _e.period_start IS NULL OR _e.period_end IS NULL OR _e.reporting_currency = '' OR _e.lead = '' THEN
      RAISE EXCEPTION 'Complete the client, title, type, period, currency and lead before finishing setup';
    END IF;
    UPDATE public.audit_engagements SET status = 'active', completed_at = coalesce(completed_at, now()) WHERE id = _engagement_id;
  END IF;
  INSERT INTO public.audit_log(actor, action, table_name, row_id, details) VALUES (_uid, CASE WHEN _complete THEN 'complete_setup' ELSE 'save_draft' END, 'audit_engagements', _engagement_id, '{}'::jsonb);
END $$;

REVOKE EXECUTE ON FUNCTION public.approve_audit_program(uuid, jsonb, uuid[], uuid, boolean, text), public.save_audit_client(uuid, uuid, jsonb), public.save_audit_engagement(uuid, jsonb, boolean) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.approve_audit_program(uuid, jsonb, uuid[], uuid, boolean, text), public.save_audit_client(uuid, uuid, jsonb), public.save_audit_engagement(uuid, jsonb, boolean) TO authenticated;
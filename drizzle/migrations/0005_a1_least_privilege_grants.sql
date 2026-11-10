-- A1 least-privilege hardening. Grants only; no RLS policy, data or function-body changes.
-- Evidence (2026-11-10): schema default privileges gave `authenticated` arwdDxtm (incl. TRUNCATE, TRIGGER, REFERENCES)
-- on every app table, and anon/authenticated USAGE+UPDATE on audit_log_id_seq, although migrations 0001/0004 intended SELECT only.
-- App paths: client reads all tables below via RLS; client writes only `procedures` (private CRUD); every other write goes through
-- SECURITY DEFINER functions owned by postgres, so they do not need caller table/sequence grants. service_role is untouched.

REVOKE ALL ON public.user_roles, public.organizations, public.organization_members, public.procedures, public.procedure_versions,
  public.audit_log, public.public_submissions, public.audit_clients, public.audit_programs, public.audit_program_items,
  public.audit_engagements, public.business_xray_ai_guard FROM anon, authenticated;

GRANT SELECT ON public.user_roles, public.organizations, public.organization_members, public.procedures, public.procedure_versions,
  public.audit_log, public.public_submissions, public.audit_clients, public.audit_programs, public.audit_program_items,
  public.audit_engagements TO authenticated;
-- Only table the browser writes directly; RLS + procedures_guard still restrict rows.
GRANT INSERT, UPDATE, DELETE ON public.procedures TO authenticated;

-- audit_log ids are generated inside SECURITY DEFINER functions/triggers only.
REVOKE ALL ON SEQUENCE public.audit_log_id_seq FROM anon, authenticated;

-- Future tables/sequences created by postgres no longer auto-grant to anon/authenticated; each migration must GRANT explicitly.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON TABLES FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON SEQUENCES FROM anon, authenticated;

-- Rollback (documented, not applied): restores the previous over-broad state; only use if a required flow breaks.
-- GRANT ALL ON <tables above> TO authenticated; GRANT USAGE, SELECT, UPDATE ON SEQUENCE public.audit_log_id_seq TO anon, authenticated;
-- ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated;
-- ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated;
-- A2: explicit database-level immutability for the audit trail, approved programs, program snapshots and procedure versions.
-- Applies to every role (incl. service_role and definer functions); only the table owner disabling the trigger in a reviewed migration can bypass it.
-- Grants and RLS are unchanged. Two existing cascade paths are preserved deliberately (documented below).

CREATE OR REPLACE FUNCTION public.reject_immutable_change()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  RAISE EXCEPTION '% on %.% is not allowed: records are immutable', TG_OP, TG_TABLE_SCHEMA, TG_TABLE_NAME
    USING ERRCODE = 'insufficient_privilege';
END $$;

-- audit_log: append-only. No update, delete or truncate ever.
CREATE TRIGGER audit_log_immutable BEFORE UPDATE OR DELETE ON public.audit_log FOR EACH ROW EXECUTE FUNCTION public.reject_immutable_change();
CREATE TRIGGER audit_log_no_truncate BEFORE TRUNCATE ON public.audit_log FOR EACH STATEMENT EXECUTE FUNCTION public.reject_immutable_change();

-- audit_programs: never updated; delete only via organization cascade (organization row already gone).
CREATE OR REPLACE FUNCTION public.guard_audit_programs()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'DELETE' AND NOT EXISTS (SELECT 1 FROM public.organizations WHERE id = OLD.organization_id) THEN RETURN OLD; END IF;
  RAISE EXCEPTION '% on public.audit_programs is not allowed: approved programs are immutable', TG_OP USING ERRCODE = 'insufficient_privilege';
END $$;
CREATE TRIGGER audit_programs_immutable BEFORE UPDATE OR DELETE ON public.audit_programs FOR EACH ROW EXECUTE FUNCTION public.guard_audit_programs();
CREATE TRIGGER audit_programs_no_truncate BEFORE TRUNCATE ON public.audit_programs FOR EACH STATEMENT EXECUTE FUNCTION public.reject_immutable_change();

-- audit_program_items: snapshot content frozen. Only allowed update = FK "ON DELETE SET NULL" clearing source_procedure_id
-- when the source library procedure is deleted (snapshot itself unchanged). Delete only via program cascade.
CREATE OR REPLACE FUNCTION public.guard_audit_program_items()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.source_procedure_id IS NULL AND OLD.source_procedure_id IS NOT NULL
     AND (to_jsonb(NEW) - 'source_procedure_id') = (to_jsonb(OLD) - 'source_procedure_id') THEN RETURN NEW; END IF;
  IF TG_OP = 'DELETE' AND NOT EXISTS (SELECT 1 FROM public.audit_programs WHERE id = OLD.program_id) THEN RETURN OLD; END IF;
  RAISE EXCEPTION '% on public.audit_program_items is not allowed: program snapshots are immutable', TG_OP USING ERRCODE = 'insufficient_privilege';
END $$;
CREATE TRIGGER audit_program_items_immutable BEFORE UPDATE OR DELETE ON public.audit_program_items FOR EACH ROW EXECUTE FUNCTION public.guard_audit_program_items();
CREATE TRIGGER audit_program_items_no_truncate BEFORE TRUNCATE ON public.audit_program_items FOR EACH STATEMENT EXECUTE FUNCTION public.reject_immutable_change();

-- procedure_versions: never updated. Delete only via cascade when the parent private procedure is deleted
-- (existing editor permission; that deletion is itself recorded in audit_log by procedures_history).
CREATE OR REPLACE FUNCTION public.guard_procedure_versions()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'DELETE' AND NOT EXISTS (SELECT 1 FROM public.procedures WHERE id = OLD.procedure_id) THEN RETURN OLD; END IF;
  RAISE EXCEPTION '% on public.procedure_versions is not allowed: versions are immutable', TG_OP USING ERRCODE = 'insufficient_privilege';
END $$;
CREATE TRIGGER procedure_versions_immutable BEFORE UPDATE OR DELETE ON public.procedure_versions FOR EACH ROW EXECUTE FUNCTION public.guard_procedure_versions();
CREATE TRIGGER procedure_versions_no_truncate BEFORE TRUNCATE ON public.procedure_versions FOR EACH STATEMENT EXECUTE FUNCTION public.reject_immutable_change();

-- Trigger functions are never called directly.
REVOKE ALL ON FUNCTION public.reject_immutable_change(), public.guard_audit_programs(), public.guard_audit_program_items(), public.guard_procedure_versions() FROM PUBLIC, anon, authenticated;

-- Rollback (documented, not applied): DROP TRIGGER <name> ON <table>; for the 8 triggers above, then DROP the 4 functions.
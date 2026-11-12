import { supabase } from "@/integrations/supabase/client";
import type { LibraryRow, ProcedureInput } from "@/lib/procedure-library";

const cols =
  "id, organization_id, visibility, version, review_status, source_procedure_id, source_version, updated_at, title_en, title_ar, objective_en, objective_ar, evidence_en, evidence_ar, steps, risks, domain, process, sector, test_type, source_type, source_reference, license_name, license_notes";
function fail(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

export async function listProcedures(): Promise<LibraryRow[]> {
  const { data, error } = await supabase
    .from("procedures")
    .select(cols)
    .order("updated_at", { ascending: false })
    .limit(500);
  fail(error);
  return (data ?? []) as unknown as LibraryRow[];
}
export async function getProcedure(id: string) {
  const { data, error } = await supabase.from("procedures").select(cols).eq("id", id).maybeSingle();
  fail(error);
  return data as unknown as LibraryRow | null;
}
export async function listVersions(id: string) {
  const { data, error } = await supabase
    .from("procedure_versions")
    .select("version, changed_at")
    .eq("procedure_id", id)
    .order("version", { ascending: false });
  fail(error);
  return data ?? [];
}
export async function createPrivate(input: ProcedureInput) {
  const { data: org, error: e1 } = await supabase.rpc("ensure_personal_organization");
  fail(e1);
  const { data, error } = await supabase
    .from("procedures")
    .insert({ ...input, visibility: "private", organization_id: org as string })
    .select("id")
    .single();
  fail(error);
  return data!.id;
}
export async function updatePrivate(id: string, input: ProcedureInput) {
  const { error } = await supabase.from("procedures").update(input).eq("id", id);
  fail(error);
}
export async function deletePrivate(id: string) {
  const { error } = await supabase.from("procedures").delete().eq("id", id);
  fail(error);
}
export async function copyToPrivate(id: string) {
  const { data, error } = await supabase.rpc("copy_procedure_to_private", { _procedure_id: id });
  fail(error);
  return data as string;
}
export async function submitForPublic(id: string) {
  const { error } = await supabase.rpc("submit_for_public_library", { _procedure_id: id });
  fail(error);
}
export async function isLibraryAdmin(userId: string) {
  const { data } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "library_admin");
  return (data ?? []).length > 0;
}
export async function listSubmissions() {
  const { data, error } = await supabase
    .from("public_submissions")
    .select("id, status, created_at, reviewer_note, proposed_snapshot")
    .order("created_at", { ascending: false });
  fail(error);
  return data ?? [];
}
export async function reviewSubmission(id: string, approve: boolean, note: string) {
  const { error } = await supabase.rpc("review_public_submission", {
    _submission_id: id,
    _approve: approve,
    _note: note,
  });
  fail(error);
}

export type ApprovalPolicy = {
  active_count: number;
  separation_required: boolean;
  can_edit: boolean;
  solo_exception: boolean;
};
export async function getApprovalPolicy(org: string): Promise<ApprovalPolicy> {
  const { data, error } = await supabase.rpc("audit_approval_policy", { _org: org });
  fail(error);
  return data as unknown as ApprovalPolicy;
}
export async function listPreparedPrograms(org: string) {
  const { data, error } = await supabase
    .from("audit_program_requests")
    .select("*")
    .eq("organization_id", org)
    .order("prepared_at", { ascending: false });
  fail(error);
  return data ?? [];
}
export async function prepareProgram(a: Parameters<typeof approveProgram>[0]) {
  const { data, error } = await supabase.rpc("prepare_audit_program", {
    _org: a.org,
    _scope: a.scope,
    _procedure_ids: a.ids,
    _idempotency_key: a.key,
    _confirm_unreviewed: a.confirm,
    _title: a.title,
  });
  fail(error);
  return data as string;
}
export type Workspace = {
  id: string;
  name: string;
  role: string;
  is_personal: boolean;
  can_edit: boolean;
};
export async function listWorkspaces(): Promise<Workspace[]> {
  const { data, error } = await supabase
    .from("organization_members")
    .select("organization_id, role, organizations(name, is_personal)");
  fail(error);
  return Promise.all(
    (data ?? []).map(async (m) => {
      const o = m.organizations as unknown as { name: string; is_personal: boolean } | null;
      const policy = await getApprovalPolicy(m.organization_id);
      return {
        id: m.organization_id,
        role: m.role,
        name: o?.name ?? "Workspace",
        is_personal: !!o?.is_personal,
        can_edit: policy.can_edit,
      };
    }),
  );
}
export async function approveProgram(a: {
  org: string;
  scope: Record<string, string>;
  ids: string[];
  key: string;
  confirm: boolean;
  title: string;
}) {
  const { data, error } = await supabase.rpc("approve_audit_program", {
    _org: a.org,
    _scope: a.scope,
    _procedure_ids: a.ids,
    _idempotency_key: a.key,
    _confirm_unreviewed: a.confirm,
    _title: a.title,
  });
  fail(error);
  return data as string;
}
export async function listAuditFiles() {
  const { data, error } = await supabase
    .from("audit_engagements")
    .select(
      "id, organization_id, title, status, period_start, period_end, updated_at, audit_clients(legal_name), audit_programs(audit_program_items(count))",
    )
    .order("updated_at", { ascending: false });
  fail(error);
  return data ?? [];
}
export async function getAuditFile(id: string) {
  const { data, error } = await supabase
    .from("audit_engagements")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  fail(error);
  return data;
}
export async function getProgramItems(programId: string) {
  const { data, error } = await supabase
    .from("audit_program_items")
    .select("*")
    .eq("program_id", programId)
    .order("position");
  fail(error);
  return data ?? [];
}
export async function getProgram(programId: string) {
  const { data, error } = await supabase
    .from("audit_programs")
    .select("*")
    .eq("id", programId)
    .maybeSingle();
  fail(error);
  return data;
}
export async function listClients(org: string) {
  const { data, error } = await supabase
    .from("audit_clients")
    .select("*")
    .eq("organization_id", org)
    .order("legal_name");
  fail(error);
  return data ?? [];
}
export async function saveClient(org: string, clientId: string | null, input: unknown) {
  const { data, error } = await supabase.rpc("save_audit_client", {
    _org: org,
    _client_id: clientId as string,
    _data: input as never,
  });
  fail(error);
  return data as string;
}
export async function saveAuditFile(id: string, input: unknown, complete: boolean) {
  const { error } = await supabase.rpc("save_audit_engagement", {
    _engagement_id: id,
    _data: input as never,
    _complete: complete,
  });
  fail(error);
}

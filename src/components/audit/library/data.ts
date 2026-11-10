import { supabase } from '@/integrations/supabase/client';
import type { LibraryRow, ProcedureInput } from '@/lib/procedure-library';

const cols = 'id, visibility, version, review_status, source_procedure_id, source_version, updated_at, title_en, title_ar, objective_en, objective_ar, evidence_en, evidence_ar, steps, risks, domain, process, sector, test_type, source_type, source_reference, license_name, license_notes';
function fail(error: { message: string } | null) { if (error) throw new Error(error.message); }

export async function listProcedures(): Promise<LibraryRow[]> {
  const { data, error } = await supabase.from('procedures').select(cols).order('updated_at', { ascending: false }).limit(500); fail(error);
  return (data ?? []) as unknown as LibraryRow[];
}
export async function getProcedure(id: string) {
  const { data, error } = await supabase.from('procedures').select(cols).eq('id', id).maybeSingle(); fail(error);
  return data as unknown as LibraryRow | null;
}
export async function listVersions(id: string) {
  const { data, error } = await supabase.from('procedure_versions').select('version, changed_at').eq('procedure_id', id).order('version', { ascending: false }); fail(error);
  return data ?? [];
}
export async function createPrivate(input: ProcedureInput) {
  const { data: org, error: e1 } = await supabase.rpc('ensure_personal_organization'); fail(e1);
  const { data, error } = await supabase.from('procedures').insert({ ...input, visibility: 'private', organization_id: org as string }).select('id').single(); fail(error);
  return data!.id;
}
export async function updatePrivate(id: string, input: ProcedureInput) { const { error } = await supabase.from('procedures').update(input).eq('id', id); fail(error); }
export async function deletePrivate(id: string) { const { error } = await supabase.from('procedures').delete().eq('id', id); fail(error); }
export async function copyToPrivate(id: string) { const { data, error } = await supabase.rpc('copy_procedure_to_private', { _procedure_id: id }); fail(error); return data as string; }
export async function submitForPublic(id: string) { const { error } = await supabase.rpc('submit_for_public_library', { _procedure_id: id }); fail(error); }
export async function isLibraryAdmin(userId: string) { const { data } = await supabase.from('user_roles').select('role').eq('user_id', userId).eq('role', 'library_admin'); return (data ?? []).length > 0; }
export async function listSubmissions() {
  const { data, error } = await supabase.from('public_submissions').select('id, status, created_at, reviewer_note, proposed_snapshot').order('created_at', { ascending: false }); fail(error);
  return data ?? [];
}
export async function reviewSubmission(id: string, approve: boolean, note: string) { const { error } = await supabase.rpc('review_public_submission', { _submission_id: id, _approve: approve, _note: note }); fail(error); }

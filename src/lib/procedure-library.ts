import { z } from 'zod';
import type { Procedure } from '@/lib/audit-model';

export const domains = ['Financial reporting', 'Revenue', 'Procurement', 'Payroll', 'Treasury', 'IT general controls', 'Governance'] as const;
export const processes = ['Order to cash', 'Procure to pay', 'Record to report', 'Hire to retire', 'Inventory', 'Fixed assets'] as const;
export const sectors = ['General', 'Retail', 'Manufacturing', 'Services', 'Construction', 'Non-profit'] as const;
export const testTypes = ['Test of controls', 'Substantive detail', 'Analytical procedure', 'Walkthrough', 'Inquiry'] as const;
export const sourceTypes = ['original', 'derived', 'licensed'] as const;

const text = (max: number) => z.string().trim().max(max);
export const procedureSchema = z.object({
  title_en: z.string().trim().min(3, 'Title must have at least 3 characters').max(200),
  title_ar: text(200),
  objective_en: text(2000), objective_ar: text(2000),
  evidence_en: text(2000), evidence_ar: text(2000),
  steps: z.array(z.string().trim().min(1).max(1000)).max(50),
  risks: z.array(z.string().trim().min(1).max(300)).max(30),
  domain: z.enum(['', ...domains]), process: z.enum(['', ...processes]), sector: z.enum(['', ...sectors]), test_type: z.enum(['', ...testTypes]),
  source_type: z.enum(sourceTypes),
  source_reference: text(500), license_name: text(200), license_notes: text(1000),
}).refine(v => v.source_type !== 'licensed' || v.license_name.length > 0, { path: ['license_name'], message: 'Licensed content needs a licence name' })
  .refine(v => v.source_type === 'original' || v.source_reference.length > 0, { path: ['source_reference'], message: 'Derived or licensed content needs a source reference' });
export type ProcedureInput = z.infer<typeof procedureSchema>;

export const emptyProcedure: ProcedureInput = { title_en: '', title_ar: '', objective_en: '', objective_ar: '', evidence_en: '', evidence_ar: '', steps: [], risks: [], domain: '', process: '', sector: '', test_type: '', source_type: 'original', source_reference: '', license_name: '', license_notes: '' };

/** Splits a textarea into one trimmed entry per non-empty line. */
export function linesToList(value: string) { return value.split('\n').map(s => s.trim()).filter(Boolean); }

export type LibraryRow = ProcedureInput & { id: string; organization_id?: string | null; visibility: 'public' | 'private'; version: number; review_status: string; source_procedure_id: string | null; source_version: number | null; updated_at: string };

/** Creates a fixed copy for an engagement; later library edits never change it. */
export function snapshotForEngagement(row: LibraryRow, nextId: string, riskId: string, owner: string): Procedure {
  return { id: nextId, title: row.title_en, objective: row.objective_en, riskId, owner, status: 'Not started', evidence: row.evidence_en, result: '', notes: `Library snapshot of ${row.id} v${row.version}. Steps: ${row.steps.join(' | ')}` };
}

export function matchesFilters(row: LibraryRow, f: { q: string; domain: string; process: string; sector: string; test_type: string }) {
  const q = f.q.trim().toLowerCase();
  return (!q || [row.title_en, row.title_ar, row.objective_en, row.objective_ar].some(v => v.toLowerCase().includes(q)))
    && (!f.domain || row.domain === f.domain) && (!f.process || row.process === f.process) && (!f.sector || row.sector === f.sector) && (!f.test_type || row.test_type === f.test_type);
}

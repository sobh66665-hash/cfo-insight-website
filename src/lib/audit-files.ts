import { z } from 'zod';
import { matchesFilters, type LibraryRow } from '@/lib/procedure-library';

export type ScopeFilters = { q: string; domain: string; process: string; sector: string; test_type: string };
export const currencies = ['SAR', 'AED', 'EGP', 'USD', 'EUR', 'KWD', 'QAR', 'BHD', 'OMR', 'Other'] as const;

/** Only approved public procedures and this workspace's own non-retired private procedures may be suggested. */
export function isSuggestible(row: LibraryRow, orgId: string) {
  return (row.visibility === 'public' && row.review_status === 'approved')
    || (row.visibility === 'private' && !!orgId && row.organization_id === orgId && row.review_status !== 'retired');
}
export const needsConfirmation = (row: LibraryRow) => row.visibility === 'private' && row.review_status !== 'approved';

/** Exact matches first; "broader" ignores the text search and accepts blank or General fields for the chosen filters. */
export function suggestProcedures(rows: LibraryRow[], orgId: string, f: ScopeFilters) {
  const pool = rows.filter(r => isSuggestible(r, orgId));
  const exact = pool.filter(r => matchesFilters(r, f));
  const ok = (v: string, want: string, general = false) => !want || v === want || v === '' || (general && v === 'General');
  const anyFilter = !!(f.domain || f.process || f.sector || f.test_type);
  const broader = anyFilter ? pool.filter(r => !exact.includes(r) && ok(r.domain, f.domain) && ok(r.process, f.process) && ok(r.sector, f.sector, true) && ok(r.test_type, f.test_type)) : [];
  return { pool, exact, broader };
}

const opt = (max: number) => z.string().trim().max(max);
export const clientSchema = z.object({
  legal_name: z.string().trim().min(2, 'Legal name must have at least 2 characters').max(300),
  registration_no: opt(100), tax_id: opt(100), industry: opt(100), country: opt(100), address: opt(500),
  contacts: z.array(z.object({ name: opt(200), role: opt(200), email: z.union([z.literal(''), z.string().trim().email('Invalid contact email').max(200)]), phone: opt(50) })).max(10),
});
export type ClientInput = z.infer<typeof clientSchema>;
export const emptyClient: ClientInput = { legal_name: '', registration_no: '', tax_id: '', industry: '', country: '', address: '', contacts: [] };

export const engagementSchema = z.object({
  client_id: z.string(), title: opt(200), engagement_type: z.enum(['', 'external', 'internal']),
  period_start: z.string(), period_end: z.string(), reporting_currency: z.string().max(10), lead: opt(200),
  team: z.array(z.string().trim().min(1).max(200)).max(30),
  key_dates: z.object({ planning: z.string(), fieldwork: z.string(), report: z.string() }),
  objectives: opt(4000), scope_notes: opt(4000),
}).refine(v => !v.period_start || !v.period_end || v.period_end > v.period_start, { path: ['period_end'], message: 'Period end must be after period start' });
export type EngagementInput = z.infer<typeof engagementSchema>;

/** Lists what is still missing before "Complete setup" is allowed (mirrors the database check). */
export function missingForCompletion(v: EngagementInput) {
  const m: string[] = [];
  if (!v.client_id) m.push('client'); if (v.title.trim().length < 3) m.push('title'); if (!v.engagement_type) m.push('type');
  if (!v.period_start || !v.period_end) m.push('period'); if (!v.reporting_currency) m.push('currency'); if (!v.lead.trim()) m.push('lead');
  return m;
}

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').replace(/\b(llc|ltd|co|company|inc|est|شركة|مؤسسة)\b/gu, '').trim();
/** Possible existing clients to offer for explicit reuse — never merged automatically. */
export function possibleClientMatches<T extends { legal_name: string }>(clients: T[], name: string) {
  const n = norm(name); if (n.length < 3) return [];
  return clients.filter(c => { const m = norm(c.legal_name); return m === n || m.includes(n) || n.includes(m); });
}

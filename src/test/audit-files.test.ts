import { describe, expect, it } from 'vitest';
import { engagementSchema, isSuggestible, missingForCompletion, needsConfirmation, possibleClientMatches, suggestProcedures } from '@/lib/audit-files';
import { emptyProcedure, type LibraryRow } from '@/lib/procedure-library';

const row = (o: Partial<LibraryRow>): LibraryRow => ({ ...emptyProcedure, id: Math.random().toString(), organization_id: null, visibility: 'public', version: 1, review_status: 'approved', source_procedure_id: null, source_version: null, updated_at: '', title_en: 'P', ...o });
const none = { q: '', domain: '', process: '', sector: '', test_type: '' };

describe('procedure suggestions', () => {
  it('excludes unapproved public and other workspaces’ private procedures', () => {
    expect(isSuggestible(row({ review_status: 'draft' }), 'A')).toBe(false);
    expect(isSuggestible(row({ visibility: 'private', organization_id: 'B', review_status: 'approved' }), 'A')).toBe(false);
    expect(isSuggestible(row({ visibility: 'private', organization_id: 'A', review_status: 'retired' }), 'A')).toBe(false);
    expect(isSuggestible(row({ visibility: 'private', organization_id: 'A', review_status: 'draft' }), 'A')).toBe(true);
  });
  it('flags only unreviewed private procedures for confirmation', () => {
    expect(needsConfirmation(row({ visibility: 'private', review_status: 'draft' }))).toBe(true);
    expect(needsConfirmation(row({}))).toBe(false);
  });
  it('splits exact and broader matches and returns nothing for an empty library', () => {
    const exact = row({ domain: 'Revenue' }); const general = row({ domain: '', sector: 'General' }); const other = row({ domain: 'Payroll' });
    const r = suggestProcedures([exact, general, other], 'A', { ...none, domain: 'Revenue', sector: 'Retail' });
    expect(r.exact).toEqual([]);
    const r2 = suggestProcedures([exact, general, other], 'A', { ...none, domain: 'Revenue' });
    expect(r2.exact).toEqual([exact]); expect(r2.broader).toEqual([general]);
    expect(suggestProcedures([], 'A', none).pool).toEqual([]);
  });
});

describe('audit file setup rules', () => {
  const base = { client_id: '', title: '', engagement_type: '' as const, period_start: '', period_end: '', reporting_currency: '', lead: '', team: [], key_dates: { planning: '', fieldwork: '', report: '' }, objectives: '', scope_notes: '' };
  it('allows partial drafts but rejects end date before start', () => {
    expect(engagementSchema.safeParse(base).success).toBe(true);
    expect(engagementSchema.safeParse({ ...base, period_start: '2026-12-31', period_end: '2026-01-01' }).success).toBe(false);
  });
  it('requires client, title, type, period, currency and lead to complete', () => {
    expect(missingForCompletion(base)).toEqual(['client', 'title', 'type', 'period', 'currency', 'lead']);
    expect(missingForCompletion({ ...base, client_id: 'c', title: 'FY26 audit', engagement_type: 'external', period_start: '2026-01-01', period_end: '2026-12-31', reporting_currency: 'SAR', lead: 'M' })).toEqual([]);
  });
  it('offers possible client matches without merging', () => {
    const list = [{ id: '1', legal_name: 'Acme Trading LLC' }, { id: '2', legal_name: 'Other Co' }];
    expect(possibleClientMatches(list, 'acme trading').map(c => c.id)).toEqual(['1']);
    expect(possibleClientMatches(list, 'ab')).toEqual([]);
  });
});

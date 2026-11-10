import { describe, expect, it } from 'vitest';
import { procedureSchema, emptyProcedure, linesToList, snapshotForEngagement, matchesFilters, type LibraryRow } from '@/lib/procedure-library';

const row: LibraryRow = { ...emptyProcedure, id: 'abc', visibility: 'public', version: 3, review_status: 'approved', source_procedure_id: null, source_version: null, updated_at: '', title_en: 'Revenue cut-off test', steps: ['Pick invoices', 'Match delivery'], domain: 'Revenue' };

describe('procedure library rules', () => {
  it('requires a title of at least 3 characters', () => { expect(procedureSchema.safeParse({ ...emptyProcedure, title_en: 'ab' }).success).toBe(false); });
  it('requires a licence name for licensed content', () => { expect(procedureSchema.safeParse({ ...emptyProcedure, title_en: 'Test', source_type: 'licensed', source_reference: 'Ref' }).success).toBe(false); });
  it('requires a source reference for derived content', () => { expect(procedureSchema.safeParse({ ...emptyProcedure, title_en: 'Test', source_type: 'derived' }).success).toBe(false); });
  it('splits steps one per non-empty line', () => { expect(linesToList('a\n\n b \n')).toEqual(['a', 'b']); });
  it('engagement snapshot records source id and version and does not track later edits', () => {
    const snap = snapshotForEngagement(row, 'P-04', 'R-01', 'Owner');
    row.title_en = 'Changed later';
    expect(snap.title).toBe('Revenue cut-off test');
    expect(snap.notes).toContain('abc v3');
    expect(snap.status).toBe('Not started');
  });
  it('filters by domain', () => { expect(matchesFilters(row, { q: '', domain: 'Payroll', process: '', sector: '', test_type: '' })).toBe(false); });
});

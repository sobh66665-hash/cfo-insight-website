import { describe, expect, it } from 'vitest';
import { createEngagement, validateNewEngagement, progress, openFindings, type NewEngagementInput } from '@/lib/audit-model';
const valid: NewEngagementInput = { client: 'Demo Holdings', sector: '', name: 'FY2026 audit', type: 'Internal', start: '2026-01-01', end: '2026-12-31', lead: 'Sara Ali', team: 'Omar Hassan, Sara Ali', status: 'Not started' };
describe('Create audit engagement', () => {
  it('accepts a complete form', () => { expect(validateNewEngagement(valid)).toEqual({}); });
  it('requires client, name, type and lead', () => {
    const e = validateNewEngagement({ ...valid, client: '', name: '', type: '', lead: '' });
    expect(Object.keys(e).sort()).toEqual(['client', 'lead', 'name', 'type']);
  });
  it('period end must be after start', () => {
    expect(validateNewEngagement({ ...valid, end: '2026-01-01' }).end).toBeDefined();
    expect(validateNewEngagement({ ...valid, end: '2025-12-31' }).end).toBeDefined();
  });
  it('creates an empty workspace with a unique id and lead first in team', () => {
    const e = createEngagement(valid, ['demo-holdings']);
    expect(e.id).toBe('demo-holdings-2');
    expect(e.team).toEqual(['Sara Ali', 'Omar Hassan']);
    expect(e.type).toBe('Internal');
    expect(e.due).toBe('2026-12-31');
    expect(progress(e)).toBe(0); expect(openFindings(e)).toBe(0);
    expect(e.risks).toEqual([]); expect(e.procedures).toEqual([]);
  });
});

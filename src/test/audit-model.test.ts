import { describe, expect, it } from 'vitest';
import { createDemoEngagements, progress, openReviews, overdueRequests, pendingEvidence, openFindings, samplePlanIssues } from '@/lib/audit-model';

function demo() {
  const e = createDemoEngagements()[0];
  if (!e) throw new Error('Missing synthetic engagement');
  return e;
}

describe('Synthetic audit workflow rules', () => {
  it('derives dashboard progress from locally completed procedures', () => {
    const e = demo();
    expect(progress(e)).toBe(40);
    const procedure = e.procedures[0]; if (!procedure) throw new Error('Missing procedure');
    procedure.status = 'Complete';
    expect(progress(e)).toBe(60);
  });
  it('resolved review notes reduce the open count', () => {
    const e = demo();
    expect(openReviews(e)).toBe(2);
    const note = e.reviews[0]; if (!note) throw new Error('Missing note');
    note.resolved = true;
    expect(openReviews(e)).toBe(1);
  });
  it('only outstanding requests before the demo date count as overdue', () => {
    const e = demo();
    expect(overdueRequests(e)).toBe(2);
    const request = e.requests[0]; const secondRequest = e.requests[1]; if (!request || !secondRequest) throw new Error('Missing requests');
    request.received = true;
    expect(overdueRequests(e)).toBe(1);
    secondRequest.due = '2026-10-28';
    expect(overdueRequests(e)).toBe(0);
  });
  it('draft report counts unresolved findings from shared state', () => {
    const e = demo();
    expect(openFindings(e)).toBe(2);
    const finding = e.findings[0]; if (!finding) throw new Error('Missing finding');
    finding.resolved = true;
    expect(openFindings(e)).toBe(1);
  });
  it('filename placeholders affect pending evidence count only', () => {
    const e = demo();
    expect(pendingEvidence(e)).toBe(1);
    const workpaper = e.workpapers[2]; if (!workpaper) throw new Error('Missing workpaper');
    workpaper.evidence.push('synthetic-demo.txt');
    expect(pendingEvidence(e)).toBe(0);
  });
  it('manual reviewer size cannot exceed the population', () => {
    const plan = demo().plan;
    expect(samplePlanIssues(plan)).toEqual([]);
    expect(samplePlanIssues({ ...plan, size: 13 })).toContain('Reviewer size must be a whole number within the population.');
  });
  it('expected error must be lower than tolerable error', () => {
    const plan = demo().plan;
    expect(samplePlanIssues({ ...plan, expectedError: 5 })).toContain('Expected error must be below tolerable error; use percentages from 0 to 100.');
  });
  it('a new session starts with fresh synthetic state', () => {
    const first = createDemoEngagements();
    const firstEngagement = first[0]; const firstFinding = firstEngagement?.findings[0];
    if (!firstEngagement || !firstFinding) throw new Error('Missing demo');
    firstFinding.resolved = true;
    firstEngagement.samples.push({ id: 'REV-1001', outcome: 'Pass', note: '' });
    const second = createDemoEngagements();
    expect(second[0]?.findings[0]?.resolved).toBe(false);
    expect(second[0]?.samples).toEqual([]);
  });
});
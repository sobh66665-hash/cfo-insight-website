import { describe, expect, it } from 'vitest';
import { createDemoEngagements, progress, openReviews, overdueRequests, pendingEvidence, openFindings, samplePlanIssues } from '@/lib/audit-model';

describe('Synthetic audit workflow rules', () => {
  it('derives dashboard progress from locally completed procedures', () => {
    const e = createDemoEngagements()[0];
    expect(progress(e)).toBe(40);
    e.procedures[0].status = 'Complete';
    expect(progress(e)).toBe(60);
  });
  it('resolved review notes reduce the open count', () => {
    const e = createDemoEngagements()[0];
    expect(openReviews(e)).toBe(2);
    e.reviews[0].resolved = true;
    expect(openReviews(e)).toBe(1);
  });
  it('only outstanding requests before the demo date count as overdue', () => {
    const e = createDemoEngagements()[0];
    expect(overdueRequests(e)).toBe(2);
    e.requests[0].received = true;
    expect(overdueRequests(e)).toBe(1);
    e.requests[1].due = '2026-10-28';
    expect(overdueRequests(e)).toBe(0);
  });
  it('draft report counts unresolved findings from shared state', () => {
    const e = createDemoEngagements()[0];
    expect(openFindings(e)).toBe(2);
    e.findings[0].resolved = true;
    expect(openFindings(e)).toBe(1);
  });
  it('filename placeholders affect pending evidence count only', () => {
    const e = createDemoEngagements()[0];
    expect(pendingEvidence(e)).toBe(1);
    e.workpapers[2].evidence.push('synthetic-demo.txt');
    expect(pendingEvidence(e)).toBe(0);
  });
  it('manual reviewer size cannot exceed the population', () => {
    const plan = createDemoEngagements()[0].plan;
    expect(samplePlanIssues(plan)).toEqual([]);
    expect(samplePlanIssues({ ...plan, size: 13 })).toContain('Reviewer size must be a whole number within the population.');
  });
  it('expected error must be lower than tolerable error', () => {
    const plan = createDemoEngagements()[0].plan;
    expect(samplePlanIssues({ ...plan, expectedError: 5 })).toContain('Expected error must be below tolerable error; use percentages from 0 to 100.');
  });
  it('a new session starts with fresh synthetic state', () => {
    const first = createDemoEngagements();
    first[0].findings[0].resolved = true;
    first[0].samples.push({ id: 'REV-1001', outcome: 'Pass', note: '' });
    const second = createDemoEngagements();
    expect(second[0].findings[0].resolved).toBe(false);
    expect(second[0].samples).toEqual([]);
  });
});
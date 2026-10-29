import { describe, expect, it } from 'vitest';
import { sampleOutcomes, sampleNeedsReason, passedSamples, populationMismatch, createDemoEngagements } from '@/lib/audit-model';

describe('Sample result states', () => {
  it('offers Unable to test and Not applicable', () => {
    expect(sampleOutcomes).toContain('Unable to test');
    expect(sampleOutcomes).toContain('Not applicable');
  });
  it('Unable to test is not counted as Pass', () => {
    expect(passedSamples([{ id: 'a', outcome: 'Unable to test', note: 'Doc missing' }, { id: 'b', outcome: 'Pass', note: '' }])).toBe(1);
  });
  it('requires a reason for Unable to test and Not applicable', () => {
    expect(sampleNeedsReason({ id: 'a', outcome: 'Unable to test', note: ' ' })).toBe(true);
    expect(sampleNeedsReason({ id: 'a', outcome: 'Not applicable', note: '' })).toBe(true);
    expect(sampleNeedsReason({ id: 'a', outcome: 'Not applicable', note: 'Voided' })).toBe(false);
    expect(sampleNeedsReason({ id: 'a', outcome: 'Pass', note: '' })).toBe(false);
  });
  it('flags population size differing from the 12 mock items', () => {
    const plan = createDemoEngagements()[0]!.plan;
    expect(populationMismatch(plan)).toBe(false);
    expect(populationMismatch({ ...plan, populationSize: 5000 })).toBe(true);
  });
});

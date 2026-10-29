export type Status = 'Not started' | 'In progress' | 'Ready for review' | 'Complete';
export const statuses: Status[] = ['Not started', 'In progress', 'Ready for review', 'Complete'];
export type Risk = { id: string; title: string; assertion: string; level: string; owner: string; status: Status };
export type Procedure = { id: string; title: string; objective: string; riskId: string; owner: string; status: Status; evidence: string; result: string; notes: string };
export type Finding = { id: string; title: string; severity: string; owner: string; due: string; response: string; resolved: boolean };
export type Workpaper = { id: string; title: string; procedureId: string; preparer: string; reviewer: string; status: Status; evidence: string[] };
export type ReviewNote = { id: string; text: string; owner: string; resolved: boolean };
export type Sample = { id: string; outcome: string; note: string };
export type SamplingPlan = { population: string; populationSize: number; confidence: number; tolerableError: number; expectedError: number; method: string; size: number; rationale: string };
export type Engagement = { id: string; client: string; name?: string; initials: string; sector: string; type: string; period: string; due: string; status: Status; team: string[]; risks: Risk[]; procedures: Procedure[]; findings: Finding[]; workpapers: Workpaper[]; reviews: ReviewNote[]; requests: { title: string; due: string; received: boolean }[]; samples: Sample[]; plan: SamplingPlan };
export const DEMO_DATE = '2026-10-28';
export const populations = ['Revenue invoices', 'Purchase invoices', 'Payroll entries'];
export const transactions = populations.flatMap((population, group) => Array.from({ length: 12 }, (_, i) => ({ id: `${['REV', 'PUR', 'PAY'][group]}-${1001 + i}`, population, date: `2026-09-${String(i + 10).padStart(2, '0')}`, counterparty: ['Demo customer A', 'Demo customer B', 'Demo customer C'][i % 3], amount: 1250 + i * 735 + group * 250 })));
export function progress(e: Engagement) { return e.procedures.length ? Math.round(e.procedures.filter(p => p.status === 'Complete').length / e.procedures.length * 100) : 0; }
export function openFindings(e: Engagement) { return e.findings.filter(f => !f.resolved).length; }
export function openReviews(e: Engagement) { return e.reviews.filter(r => !r.resolved).length; }
export function overdueRequests(e: Engagement) { return e.requests.filter(r => !r.received && r.due < DEMO_DATE).length; }
export function pendingEvidence(e: Engagement) { return e.workpapers.filter(w => w.evidence.length === 0).length; }
export function samplePlanIssues(plan: SamplingPlan) {
  const issues: string[] = [];
  if (!Number.isInteger(plan.populationSize) || plan.populationSize < 1) issues.push('Population size must be a positive whole number.');
  if (!Number.isInteger(plan.size) || plan.size < 1 || plan.size > plan.populationSize) issues.push('Reviewer size must be a whole number within the population.');
  if (plan.confidence <= 0 || plan.confidence >= 100) issues.push('Confidence level must be between 0 and 100.');
  if (plan.tolerableError <= 0 || plan.tolerableError > 100 || plan.expectedError < 0 || plan.expectedError >= plan.tolerableError) issues.push('Expected error must be below tolerable error; use percentages from 0 to 100.');
  return issues;
}
export const sampleOutcomes = ['Not tested', 'Pass', 'Exception', 'Unable to test', 'Not applicable'] as const;
export const reasonRequiredOutcomes = ['Unable to test', 'Not applicable'];
/** Returns true when a sample result needs a reason that is missing. */
export function sampleNeedsReason(s: Sample) { return reasonRequiredOutcomes.includes(s.outcome) && !s.note.trim(); }
/** Only an explicit Pass counts as passed; Unable to test is never a pass. */
export function passedSamples(samples: Sample[]) { return samples.filter(s => s.outcome === 'Pass').length; }
export const MOCK_ITEMS_PER_POPULATION = 12;
export function populationMismatch(plan: SamplingPlan) { return plan.populationSize !== MOCK_ITEMS_PER_POPULATION; }
export function createDemoEngagements(): Engagement[] {
  return ([
    ['atlas', 'Atlas Trading Group', 'AT', 'Trading & distribution', 'External', '2026-11-12', 'In progress'],
    ['noura', 'Noura Healthcare', 'NH', 'Healthcare', 'External', '2026-11-05', 'Ready for review'],
    ['meridian', 'Meridian Logistics', 'ML', 'Transport & logistics', 'Internal', '2026-11-20', 'In progress'],
    ['cedar', 'Cedar Technologies', 'CT', 'Technology', 'External', '2026-12-03', 'Not started'],
  ] as const).map(([id, client, initials, sector, type, due, status], index) => ({
    id, client, initials, sector, type, due, status: status as Status, period: '01 Jan – 30 Sep 2026', team: ['Mariam Adel', 'Omar Hassan', 'Sara Ali'],
    risks: [
      { id: 'R-01', title: 'Revenue recorded before delivery', assertion: 'Cut-off / occurrence', level: 'High', owner: 'Mariam Adel', status: 'In progress' },
      { id: 'R-02', title: 'Unrecorded supplier liabilities', assertion: 'Completeness', level: 'Medium', owner: 'Omar Hassan', status: 'Ready for review' },
      { id: 'R-03', title: 'Inventory valuation uncertainty', assertion: 'Valuation', level: 'High', owner: 'Sara Ali', status: 'Not started' },
    ],
    procedures: [
      { id: 'P-01', title: 'Revenue cut-off testing', objective: 'Compare invoice and delivery dates around period end.', riskId: 'R-01', owner: 'Mariam Adel', status: index === 1 ? 'Complete' : 'In progress', evidence: 'Invoices and delivery confirmations', result: '', notes: 'Confirm delivery dates for selected invoices.' },
      { id: 'P-02', title: 'Search for unrecorded liabilities', objective: 'Inspect post-period payments against recorded liabilities.', riskId: 'R-02', owner: 'Omar Hassan', status: index === 3 ? 'Not started' : 'Complete', evidence: 'Payment listing and supplier statements', result: 'Demo payments inspected; exceptions tracked separately.', notes: '' },
      { id: 'P-03', title: 'Inventory valuation review', objective: 'Compare carrying values to synthetic selling-price information.', riskId: 'R-03', owner: 'Sara Ali', status: 'Not started', evidence: 'Inventory listing and valuation worksheet', result: '', notes: '' },
      { id: 'P-04', title: 'Revenue analytical review', objective: 'Investigate unexpected monthly revenue movements.', riskId: 'R-01', owner: 'Mariam Adel', status: index === 3 ? 'Not started' : 'Complete', evidence: 'Monthly sales reconciliation', result: 'Synthetic revenue trends reviewed.', notes: '' },
      { id: 'P-05', title: 'Supplier balance reconciliation', objective: 'Reconcile supplier statements to the synthetic ledger.', riskId: 'R-02', owner: 'Omar Hassan', status: 'Ready for review', evidence: 'Supplier reconciliation', result: 'One demo difference remains open.', notes: 'Explain the reconciling item.' },
    ],
    findings: [{ id: 'F-01', title: 'Missing delivery confirmation', severity: 'High', owner: 'Mariam Adel', due: '2026-11-02', response: 'Demo management response pending.', resolved: false }, { id: 'F-02', title: 'Supplier reconciliation difference', severity: 'Medium', owner: 'Omar Hassan', due: '2026-11-04', response: 'Investigating the synthetic reconciling item.', resolved: index === 1 }],
    workpapers: [{ id: 'WP-01', title: 'Revenue cut-off worksheet', procedureId: 'P-01', preparer: 'Mariam Adel', reviewer: 'Sara Ali', status: 'In progress', evidence: ['Synthetic invoice extract'] }, { id: 'WP-02', title: 'Subsequent payments review', procedureId: 'P-02', preparer: 'Omar Hassan', reviewer: 'Sara Ali', status: 'Complete', evidence: ['Synthetic payment schedule'] }, { id: 'WP-03', title: 'Inventory valuation', procedureId: 'P-03', preparer: 'Sara Ali', reviewer: 'Mariam Adel', status: 'Not started', evidence: [] }],
    reviews: [{ id: 'RN-01', text: 'Document the rationale for revenue sample selection.', owner: 'Mariam Adel', resolved: false }, { id: 'RN-02', text: 'Cross-reference the supplier difference to F-02.', owner: 'Omar Hassan', resolved: false }],
    requests: [{ title: 'September delivery confirmations', due: '2026-10-25', received: false }, { title: 'Inventory ageing schedule', due: '2026-10-27', received: false }, { title: 'Supplier statements', due: '2026-11-01', received: index === 1 }],
    samples: [], plan: { population: 'Revenue invoices', populationSize: 12, confidence: 95, tolerableError: 5, expectedError: 1, method: 'Judgmental', size: 3, rationale: 'Demo reviewer selection focused on period-end items.' },
  }));
}
export type NewEngagementInput = { client: string; sector: string; name: string; type: 'External' | 'Internal' | ''; start: string; end: string; lead: string; team: string; status: Status };
export type NewEngagementErrors = Partial<Record<keyof NewEngagementInput, { en: string; ar: string }>>;
const isoDate = /^\d{4}-\d{2}-\d{2}$/;
export function validateNewEngagement(input: NewEngagementInput): NewEngagementErrors {
  const errors: NewEngagementErrors = {};
  if (input.client.trim().length < 2) errors.client = { en: 'Enter or select a client (2+ characters).', ar: 'أدخل أو اختر عميلاً (حرفان على الأقل).' };
  if (input.client.trim().length > 120) errors.client = { en: 'Client name must be 120 characters or fewer.', ar: 'يجب ألا يتجاوز اسم العميل 120 حرفاً.' };
  if (input.name.trim().length < 3 || input.name.trim().length > 150) errors.name = { en: 'Engagement name must be 3–150 characters.', ar: 'يجب أن يكون اسم المهمة بين 3 و150 حرفاً.' };
  if (input.type !== 'External' && input.type !== 'Internal') errors.type = { en: 'Choose internal or external audit.', ar: 'اختر تدقيقاً داخلياً أو خارجياً.' };
  if (!isoDate.test(input.start)) errors.start = { en: 'Select the fiscal period start date.', ar: 'اختر تاريخ بداية الفترة المالية.' };
  if (!isoDate.test(input.end)) errors.end = { en: 'Select the fiscal period end date.', ar: 'اختر تاريخ نهاية الفترة المالية.' };
  else if (isoDate.test(input.start) && input.end <= input.start) errors.end = { en: 'Period end must be after the period start.', ar: 'يجب أن تكون نهاية الفترة بعد بدايتها.' };
  if (input.lead.trim().length < 2 || input.lead.trim().length > 80) errors.lead = { en: 'Enter the engagement lead (2–80 characters).', ar: 'أدخل قائد المهمة (2–80 حرفاً).' };
  if (teamMembers(input.team).some(m => m.length > 80) || teamMembers(input.team).length > 15) errors.team = { en: 'Up to 15 team members, 80 characters each.', ar: 'حتى 15 عضواً، 80 حرفاً لكل اسم.' };
  return errors;
}
export function teamMembers(team: string) { return team.split(/[,،\n]/).map(m => m.trim()).filter(Boolean); }
function formatDate(iso: string) { const [y, m, d] = iso.split('-'); const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']; return `${d} ${months[Number(m) - 1]} ${y}`; }
export function createEngagement(input: NewEngagementInput, existingIds: string[]): Engagement {
  const client = input.client.trim();
  const base = client.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || 'engagement';
  let id = base; let n = 2; while (existingIds.includes(id)) id = `${base}-${n++}`;
  const words = client.split(/\s+/).filter(Boolean);
  const initials = (words.length > 1 ? `${words[0]![0]}${words[1]![0]}` : client.slice(0, 2)).toUpperCase();
  const lead = input.lead.trim();
  const team = [lead, ...teamMembers(input.team).filter(m => m !== lead)];
  return { id, client, name: input.name.trim(), initials, sector: input.sector.trim() || 'Not specified', type: input.type || 'External', period: `${formatDate(input.start)} – ${formatDate(input.end)}`, due: input.end, status: input.status, team, risks: [], procedures: [], findings: [], workpapers: [], reviews: [], requests: [], samples: [], plan: { population: 'Revenue invoices', populationSize: 12, confidence: 95, tolerableError: 5, expectedError: 1, method: 'Judgmental', size: 3, rationale: '' } };
}

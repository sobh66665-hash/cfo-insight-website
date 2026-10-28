import type { ReactNode } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowLeft, BriefcaseBusiness } from 'lucide-react';
import { useAudit } from '@/components/audit/AuditContext';
import { ProgressBar, StatusSelect, useAuditText } from '@/components/audit/shared';
import { PlanningProgram } from '@/components/audit/PlanningProgram';
import { Samples } from '@/components/audit/Samples';
import { Workpapers } from '@/components/audit/Workpapers';
import { Findings } from '@/components/audit/Findings';
import { OverviewReport } from '@/components/audit/OverviewReport';
import { progress, type Engagement } from '@/lib/audit-model';
import { auditTabs, isAuditTab, type AuditTab } from '@/lib/audit-tabs';

export const Route = createFileRoute('/audit/engagements/$engagementId')({
  validateSearch: (search: Record<string, unknown>): { tab: AuditTab } => ({ tab: isAuditTab(search['tab']) ? search['tab'] : 'overview' }),
  head: ({ params }) => ({ meta: [{ title: `${params.engagementId === 'atlas' ? 'Atlas Trading Group' : params.engagementId === 'noura' ? 'Noura Healthcare' : params.engagementId === 'meridian' ? 'Meridian Logistics' : params.engagementId === 'cedar' ? 'Cedar Technologies' : 'Engagement'} | CFO Insight Audit` }, { name: 'description', content: 'Synthetic engagement workflow from risk assessment to draft review summary.' }, { property: 'og:title', content: 'CFO Insight Audit Engagement Workflow' }, { property: 'og:description', content: 'Planning, procedures, manual samples, evidence and findings in a session-only prototype.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: EngagementDetail,
});
function EngagementDetail() {
  const { engagementId } = Route.useParams(); const { tab } = Route.useSearch(); const { engagements, update } = useAudit(); const t = useAuditText();
  const e = engagements.find(item => item.id === engagementId);
  if (!e) return <div className="py-10"><h1 className="text-2xl font-semibold">{t('Demo engagement not found', 'المهمة التجريبية غير موجودة')}</h1><Link to="/audit/engagements" className="mt-4 inline-block text-primary underline">{t('Back to engagements', 'العودة إلى المهام')}</Link></div>;
  const labels: Record<AuditTab, string> = { overview: t('Overview', 'نظرة عامة'), planning: t('Planning & Risk Assessment', 'التخطيط وتقييم المخاطر'), program: t('Audit Program', 'برنامج التدقيق'), samples: t('Samples & Tests', 'العينات والاختبارات'), workpapers: t('Workpapers & Evidence', 'أوراق العمل والأدلة'), findings: t('Findings & Review', 'النتائج والمراجعة'), reports: t('Reports', 'التقارير') };
  return <><Link to="/audit/engagements" className="mb-5 inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-primary"><ArrowLeft size={14} className="rtl:rotate-180"/>{t('All engagements', 'جميع المهام')}</Link><div className="mb-5 flex flex-wrap items-start justify-between gap-4"><div><div className="mb-2 flex items-center gap-2 text-xs text-primary"><BriefcaseBusiness size={14}/>{e.id.toUpperCase()}-26 · {t('Synthetic engagement', 'مهمة مصطنعة')}</div><h1 className="text-2xl font-semibold md:text-3xl">{e.client}</h1>{e.name && <p className="mt-1 text-base">{e.name}</p>}<p className="mt-2 text-sm text-muted-foreground">{e.team[0] && <>{t('Lead', 'القائد')}: {e.team[0]} · </>}{e.sector} · {e.type === 'External' ? t('External audit', 'تدقيق خارجي') : t('Internal audit', 'تدقيق داخلي')} · {e.period}</p></div><div className="flex min-w-48 flex-col gap-3"><StatusSelect label="Engagement status" value={e.status} onChange={status => update(e.id, old => ({ ...old, status }))}/><ProgressBar value={progress(e)}/></div></div><nav aria-label={t('Engagement workflow tabs', 'مراحل سير عمل المهمة')} className="mb-7 flex gap-5 overflow-x-auto border-b">{auditTabs.map(key => <Link key={key} to="/audit/engagements/$engagementId" params={{ engagementId: e.id }} search={{ tab: key }} resetScroll={false} aria-current={tab === key ? 'page' : undefined} className={`shrink-0 border-b-2 pb-3 pt-2 text-sm ${tab === key ? 'border-primary font-medium text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>{labels[key]}</Link>)}</nav>
    <NextAction engagement={e} tab={tab}/>
    {tab === 'overview' && <OverviewReport engagement={e}/>}{tab === 'planning' && <PlanningProgram engagement={e} mode="planning"/>}{tab === 'program' && <PlanningProgram engagement={e} mode="program"/>}{tab === 'samples' && <Samples engagement={e}/>}{tab === 'workpapers' && <Workpapers engagement={e}/>}{tab === 'findings' && <Findings engagement={e}/>}{tab === 'reports' && <OverviewReport engagement={e} report/>}
  </>;
}
function NextAction({ engagement: e, tab }: { engagement: Engagement; tab: AuditTab }) {
  const t = useAuditText();
  const go = (to: AuditTab, label: string) => <Link to="/audit/engagements/$engagementId" params={{ engagementId: e.id }} search={{ tab: to }} className="mt-3 inline-flex rounded-md bg-primary px-3 py-2 text-xs font-medium text-primary-foreground">{label}</Link>;
  const msg: Partial<Record<AuditTab, [boolean, string, ReactNode]>> = {
    overview: [!e.risks.length, t('New engagement: start by identifying risks in Planning & Risk Assessment.', 'مهمة جديدة: ابدأ بتحديد المخاطر في التخطيط وتقييم المخاطر.'), go('planning', t('Go to planning', 'الانتقال إلى التخطيط'))],
    planning: [!e.risks.length, t('No risks yet. Use "Add demo risk" to record the first risk and assertion.', 'لا مخاطر بعد. استخدم "إضافة خطر تجريبي" لتسجيل أول خطر.'), null],
    program: [!e.procedures.length, e.risks.length ? t('No procedures yet. Use "Add demo procedure" and link it to a risk.', 'لا إجراءات بعد. استخدم "إضافة إجراء تجريبي" واربطه بخطر.') : t('Add at least one risk before creating procedures.', 'أضف خطراً واحداً على الأقل قبل إنشاء الإجراءات.'), e.risks.length ? null : go('planning', t('Add a risk', 'إضافة خطر'))],
    samples: [!e.samples.length, t('No samples selected yet. Set the reviewer-determined plan, then select synthetic items.', 'لم تُختر عينات بعد. حدد خطة المراجع ثم اختر عناصر مصطنعة.'), null],
    workpapers: [!e.workpapers.length, t('No workpapers yet. Workpapers follow from audit procedures; use filename placeholders only.', 'لا أوراق عمل بعد. تتبع أوراق العمل إجراءات التدقيق؛ استخدم أسماء ملفات وهمية فقط.'), e.procedures.length ? null : go('program', t('Build the audit program', 'إعداد برنامج التدقيق'))],
    findings: [!e.findings.length && !e.reviews.length, t('No findings or review notes yet. Record them as testing progresses.', 'لا نتائج أو ملاحظات مراجعة بعد. سجلها مع تقدم الاختبار.'), null],
    reports: [!e.procedures.length, t('The draft summary fills in as procedures and findings are recorded.', 'يكتمل الملخص المبدئي مع تسجيل الإجراءات والنتائج.'), go('program', t('Go to audit program', 'الانتقال إلى برنامج التدقيق'))],
  };
  const m = msg[tab]; if (!m || !m[0]) return null;
  return <div role="status" className="mb-6 rounded-lg border border-dashed bg-card p-5 text-sm"><p className="font-medium">{t('Next step', 'الخطوة التالية')}</p><p className="mt-1 text-muted-foreground">{m[1]}</p>{m[2]}</div>;
}

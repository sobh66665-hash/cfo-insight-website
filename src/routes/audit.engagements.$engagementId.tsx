import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowLeft, BriefcaseBusiness } from 'lucide-react';
import { useAudit } from '@/components/audit/AuditContext';
import { ProgressBar, StatusSelect, useAuditText } from '@/components/audit/shared';
import { PlanningProgram } from '@/components/audit/PlanningProgram';
import { Samples } from '@/components/audit/Samples';
import { Workpapers } from '@/components/audit/Workpapers';
import { Findings } from '@/components/audit/Findings';
import { OverviewReport } from '@/components/audit/OverviewReport';
import { progress } from '@/lib/audit-model';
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
  return <><Link to="/audit/engagements" className="mb-5 inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-primary"><ArrowLeft size={14} className="rtl:rotate-180"/>{t('All engagements', 'جميع المهام')}</Link><div className="mb-5 flex flex-wrap items-start justify-between gap-4"><div><div className="mb-2 flex items-center gap-2 text-xs text-primary"><BriefcaseBusiness size={14}/>{e.id.toUpperCase()}-26 · {t('Synthetic engagement', 'مهمة مصطنعة')}</div><h1 className="text-2xl font-semibold md:text-3xl">{e.client}</h1><p className="mt-2 text-sm text-muted-foreground">{e.sector} · {e.type === 'External' ? t('External audit', 'تدقيق خارجي') : t('Internal audit', 'تدقيق داخلي')} · {e.period}</p></div><div className="flex min-w-48 flex-col gap-3"><StatusSelect label="Engagement status" value={e.status} onChange={status => update(e.id, old => ({ ...old, status }))}/><ProgressBar value={progress(e)}/></div></div><nav aria-label={t('Engagement workflow tabs', 'مراحل سير عمل المهمة')} className="mb-7 flex gap-5 overflow-x-auto border-b">{auditTabs.map(key => <Link key={key} to="/audit/engagements/$engagementId" params={{ engagementId: e.id }} search={{ tab: key }} resetScroll={false} aria-current={tab === key ? 'page' : undefined} className={`shrink-0 border-b-2 pb-3 pt-2 text-sm ${tab === key ? 'border-primary font-medium text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>{labels[key]}</Link>)}</nav>
    {tab === 'overview' && <OverviewReport engagement={e}/>}{tab === 'planning' && <PlanningProgram engagement={e} mode="planning"/>}{tab === 'program' && <PlanningProgram engagement={e} mode="program"/>}{tab === 'samples' && <Samples engagement={e}/>}{tab === 'workpapers' && <Workpapers engagement={e}/>}{tab === 'findings' && <Findings engagement={e}/>}{tab === 'reports' && <OverviewReport engagement={e} report/>}
  </>;
}
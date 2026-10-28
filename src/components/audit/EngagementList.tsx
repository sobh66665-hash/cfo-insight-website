import { Link } from '@tanstack/react-router';
import { Search, ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { useAudit } from './AuditContext';
import { Badge, ProgressBar, StatusBadge, Table, useAuditText } from './shared';
import { progress, openReviews } from '@/lib/audit-model';

export function EngagementList({ compact = false }: { compact?: boolean }) {
  const { engagements } = useAudit();
  const t = useAuditText();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const rows = engagements.filter(e => `${e.client} ${e.sector} ${e.id}`.toLowerCase().includes(query.toLowerCase()) && (filter === 'All' || e.type === filter));
  return <><div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"><div className="flex items-center gap-2"><h2 className="text-base font-semibold">{compact ? t('Active engagements', 'المهام النشطة') : t('Engagement directory', 'دليل المهام')}</h2><Badge>{rows.length}</Badge></div><div className="flex w-full gap-2 sm:w-auto"><div className="relative min-w-0 flex-1 sm:w-60"><Search size={15} className="absolute start-3 top-3 text-muted-foreground"/><input className="audit-input audit-search-input" aria-label={t('Search engagements', 'بحث في المهام')} placeholder={t('Search client or engagement…', 'بحث عن عميل أو مهمة…')} value={query} onChange={e => setQuery(e.target.value)}/></div><div className="w-28 shrink-0"><select className="audit-input" aria-label={t('Audit type filter', 'نوع التدقيق')} value={filter} onChange={e => setFilter(e.target.value)}><option value="All">{t('All types', 'كل الأنواع')}</option><option value="External">{t('External', 'خارجي')}</option><option value="Internal">{t('Internal', 'داخلي')}</option></select></div></div></div>
    <Table headers={[t('Client / engagement', 'العميل / المهمة'), t('Type & period', 'النوع والفترة'), t('Status', 'الحالة'), t('Due date', 'الاستحقاق'), t('Progress', 'التقدم'), t('Review notes', 'ملاحظات المراجعة'), '']}>
      {rows.map(e => <tr key={e.id}><td><Link to="/audit/engagements/$engagementId" params={{ engagementId: e.id }} search={{ tab: 'overview' }} className="flex min-w-52 items-center gap-3 group"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-md border bg-secondary text-xs font-semibold text-primary">{e.initials}</span><span><strong className="block font-medium group-hover:text-primary">{e.client}</strong><span className="mt-1 block text-xs text-muted-foreground">{e.sector} · {e.id.toUpperCase()}-26</span></span></Link></td><td className="min-w-44"><span>{e.type === 'External' ? t('External audit', 'تدقيق خارجي') : t('Internal audit', 'تدقيق داخلي')}</span><span className="mt-1 block text-xs text-muted-foreground">{e.period}</span></td><td><StatusBadge status={e.status}/></td><td className="whitespace-nowrap tabular-nums">{e.due}</td><td><ProgressBar value={progress(e)}/></td><td><Badge tone={openReviews(e) ? 'warning' : 'success'}>{openReviews(e)} {t('open', 'مفتوحة')}</Badge></td><td><Link to="/audit/engagements/$engagementId" params={{ engagementId: e.id }} search={{ tab: 'overview' }} aria-label={`${t('Open', 'فتح')} ${e.client}`} className="inline-flex p-1 text-muted-foreground hover:text-primary"><ArrowUpRight size={18}/></Link></td></tr>)}
      {!rows.length && <tr><td colSpan={7} className="text-center text-muted-foreground">{t('No matching engagements.', 'لا توجد مهام مطابقة.')}</td></tr>}
    </Table></>;
}
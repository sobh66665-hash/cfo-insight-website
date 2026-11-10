import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { SignInGate } from '@/components/audit/library/SignInGate';
import { listAuditFiles } from '@/components/audit/library/data';
import { Badge, SectionTitle, Table, useAuditText } from '@/components/audit/shared';

export const Route = createFileRoute('/audit/files/')({
  head: () => ({ meta: [
    { title: 'Saved audit files — CFO Insight audit workspace' },
    { name: 'description', content: 'Saved audit engagements with approved procedure programs.' },
    { property: 'og:title', content: 'Saved audit files — CFO Insight' },
    { property: 'og:description', content: 'Workspace audit files linked to clients and approved programs.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' },
  ] }),
  component: () => <SignInGate>{user => <Files userId={user.id}/>}</SignInGate>,
});

function Files({ userId }: { userId: string }) {
  const t = useAuditText();
  const q = useQuery({ queryKey: ['audit-files', userId], queryFn: listAuditFiles });
  return <>
    <SectionTitle title={t('Saved audit files', 'ملفات التدقيق المحفوظة')} body={t('Stored in your workspace and visible to its members. Demo engagements are separate and are not saved.', 'محفوظة في مساحة عملك وتظهر لأعضائها. المهام التجريبية منفصلة ولا تُحفظ.')} action={<Link to="/audit/library" className="text-sm font-medium text-primary underline-offset-2 hover:underline">{t('Build a new program in the library', 'ابنِ برنامجًا جديدًا من المكتبة')}</Link>}/>
    {q.isLoading ? <p role="status" className="text-sm text-muted-foreground">{t('Loading…', 'جارٍ التحميل…')}</p>
      : q.isError ? <p role="alert" className="text-sm text-destructive">{q.error.message}</p>
      : !q.data?.length ? <div className="rounded-lg border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">{t('No saved audit files yet. Open the library, choose “Build audit program”, select procedures and approve.', 'لا ملفات تدقيق محفوظة بعد. افتح المكتبة واختر «بناء برنامج التدقيق» ثم اختر الإجراءات واعتمدها.')}</div>
      : <div className="overflow-hidden rounded-lg border bg-card"><Table headers={[t('Audit file', 'ملف التدقيق'), t('Client', 'العميل'), t('Period', 'الفترة'), t('Procedures', 'الإجراءات'), t('Status', 'الحالة')]}>{q.data.map(e => { const client = e.audit_clients as unknown as { legal_name: string } | null; const prog = e.audit_programs as unknown as { audit_program_items: { count: number }[] } | null; return <tr key={e.id}><td><Link to="/audit/files/$engagementId" params={{ engagementId: e.id }} className="font-medium text-primary underline-offset-2 hover:underline">{e.title || t('Untitled audit file', 'ملف تدقيق بلا عنوان')}</Link></td><td>{client?.legal_name ?? '—'}</td><td className="text-xs">{e.period_start && e.period_end ? `${e.period_start} → ${e.period_end}` : '—'}</td><td>{prog?.audit_program_items?.[0]?.count ?? 0}</td><td><Badge tone={e.status === 'active' ? 'success' : 'warning'}>{e.status === 'active' ? t('Setup complete', 'اكتمل الإعداد') : t('Draft', 'مسودة')}</Badge></td></tr>; })}</Table></div>}
  </>;
}

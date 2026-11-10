import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { Plus, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { domains, processes, sectors, testTypes, emptyProcedure, matchesFilters } from '@/lib/procedure-library';
import { listProcedures, createPrivate, isLibraryAdmin, listSubmissions, reviewSubmission } from '@/components/audit/library/data';
import { ProcedureForm } from '@/components/audit/library/ProcedureForm';
import { ProgramBuilder } from '@/components/audit/program/ProgramBuilder';
import { SignInGate } from '@/components/audit/library/SignInGate';
import { Badge, Field, SectionTitle, Table, useAuditText } from '@/components/audit/shared';

export const Route = createFileRoute('/audit/library/')({
  head: () => ({ meta: [
    { title: 'Procedure library — CFO Insight audit workspace' },
    { name: 'description', content: 'Public and private audit procedure library with search and filters.' },
    { property: 'og:title', content: 'Audit procedure library — CFO Insight' },
    { property: 'og:description', content: 'Search, copy and manage audit procedures.' },
  ] }),
  component: () => <SignInGate>{user => <Library userId={user.id} email={user.email ?? ''}/>}</SignInGate>,
});

const noFilters = { q: '', domain: '', process: '', sector: '', test_type: '' };

function Library({ userId, email }: { userId: string; email: string }) {
  const t = useAuditText(); const qc = useQueryClient(); const navigate = useNavigate();
  const [tab, setTab] = useState<'public' | 'private' | 'program' | 'review'>('public');
  const [f, setF] = useState(noFilters);
  const filtered = Object.values(f).some(Boolean);
  const [creating, setCreating] = useState(false);
  const q = useQuery({ queryKey: ['procedures', userId], queryFn: listProcedures });
  const admin = useQuery({ queryKey: ['library-admin', userId], queryFn: () => isLibraryAdmin(userId) });
  const create = useMutation({ mutationFn: createPrivate, onSuccess: id => { toast.success(t('Private procedure saved', 'تم حفظ الإجراء الخاص')); qc.invalidateQueries({ queryKey: ['procedures'] }); setCreating(false); navigate({ to: '/audit/library/$procedureId', params: { procedureId: id } }); }, onError: e => toast.error(e.message) });
  const rows = useMemo(() => (q.data ?? []).filter(r => (tab === 'public' ? r.visibility === 'public' && r.review_status === 'approved' : r.visibility === 'private') && matchesFilters(r, f)), [q.data, tab, f]);
  async function signOut() { await qc.cancelQueries(); qc.clear(); await supabase.auth.signOut(); navigate({ to: '/auth', replace: true }); }
  const sel = (k: keyof typeof f, label: string, opts: readonly string[]) => <Field label={label}><select className="audit-input" value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })}><option value="">{t('All', 'الكل')}</option>{opts.map(o => <option key={o}>{o}</option>)}</select></Field>;
  return <>
    <SectionTitle title={t('Procedure library', 'مكتبة الإجراءات')} body={t('Public procedures are approved by a library administrator. Private procedures belong to your workspace.', 'يعتمد مسؤول المكتبة الإجراءات العامة. الإجراءات الخاصة تخص مساحتك.')} action={<div className="flex flex-wrap items-center gap-2"><span className="text-xs text-muted-foreground">{email}</span><Button size="sm" variant="outline" onClick={signOut}><LogOut/>{t('Sign out', 'خروج')}</Button><Button size="sm" onClick={() => setCreating(true)}><Plus/>{t('New private procedure', 'إجراء خاص جديد')}</Button></div>}/>
    <div role="tablist" className="mb-4 flex gap-2">{([['public', t('Public library', 'المكتبة العامة')], ['private', t('My procedures', 'إجراءاتي')], ['program', t('Build audit program', 'بناء برنامج التدقيق')], ...(admin.data ? [['review', t('Review submissions', 'مراجعة الاقتراحات')]] : [])] as [typeof tab, string][]).map(([k, l]) => <Button key={k} role="tab" aria-selected={tab === k} size="sm" variant={tab === k ? 'default' : 'outline'} onClick={() => setTab(k)}>{l}</Button>)}</div>
    {tab === 'review' ? <ReviewQueue/> : <>
      <div className="mb-4 grid gap-3 rounded-lg border bg-card p-4 md:grid-cols-5"><Field label={t('Search', 'بحث')}><input type="search" className="audit-input" value={f.q} onChange={e => setF({ ...f, q: e.target.value })}/></Field>{sel('domain', t('Domain', 'المجال'), domains)}{sel('process', t('Process', 'العملية'), processes)}{sel('sector', t('Sector', 'القطاع'), sectors)}{sel('test_type', t('Test type', 'نوع الاختبار'), testTypes)}</div>
      {tab === 'program' ? (q.isLoading ? <p role="status" className="text-sm text-muted-foreground">{t('Loading procedures…', 'جارٍ تحميل الإجراءات…')}</p> : q.isError ? <p role="alert" className="text-sm text-destructive">{q.error.message}</p> : <ProgramBuilder rows={q.data ?? []} filters={f} userId={userId}/>) : <>
      {!q.isLoading && !q.isError && <p role="status" aria-live="polite" className="mb-2 text-xs text-muted-foreground">{tab === 'public' ? t('Public library', 'المكتبة العامة') : t('My procedures', 'إجراءاتي')} · {t(`${rows.length} shown`, `${rows.length} معروضة`)}{filtered ? t(' · filters on', ' · الفلاتر مفعّلة') : ''}</p>}
      {q.isLoading ? <p role="status" className="text-sm text-muted-foreground">{t('Loading procedures…', 'جارٍ تحميل الإجراءات…')}</p>
        : q.isError ? <p role="alert" className="text-sm text-destructive">{t('Could not load procedures.', 'تعذر تحميل الإجراءات.')} {q.error.message}</p>
        : rows.length === 0 ? <div role="status" className="rounded-lg border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">{filtered ? <>{t('No procedures match these filters.', 'لا توجد إجراءات تطابق هذه الفلاتر.')} <Button size="sm" variant="link" onClick={() => setF(noFilters)}>{t('Clear filters', 'مسح الفلاتر')}</Button></> : tab === 'public' ? t('No approved public procedures yet.', 'لا توجد إجراءات عامة معتمدة بعد.') : t('No private procedures yet. Create one or copy from the public library.', 'لا إجراءات خاصة بعد. أنشئ واحدًا أو انسخ من المكتبة العامة.')}</div>
        : <div className="overflow-hidden rounded-lg border bg-card"><Table headers={[t('Procedure', 'الإجراء'), t('Domain / process', 'المجال / العملية'), t('Test type', 'نوع الاختبار'), t('Version', 'الإصدار'), t('Status', 'الحالة')]}>{rows.map(r => <tr key={r.id}><td><Link className="font-medium text-primary underline-offset-2 hover:underline" to="/audit/library/$procedureId" params={{ procedureId: r.id }}>{r.title_en}</Link>{r.title_ar && <p className="text-xs text-muted-foreground" dir="rtl">{r.title_ar}</p>}</td><td className="text-xs">{[r.domain, r.process].filter(Boolean).join(' · ') || '—'}</td><td className="text-xs">{r.test_type || '—'}</td><td>v{r.version}</td><td><Badge tone={r.review_status === 'approved' ? 'success' : 'neutral'}>{r.review_status}</Badge></td></tr>)}</Table></div>}
    </>}</>}
    <Dialog open={creating} onOpenChange={setCreating}><DialogContent className="max-h-[90dvh] max-w-3xl overflow-y-auto"><DialogTitle>{t('New private procedure', 'إجراء خاص جديد')}</DialogTitle><DialogDescription>{t('Saved to your workspace only.', 'يُحفظ في مساحتك فقط.')}</DialogDescription><ProcedureForm initial={emptyProcedure} busy={create.isPending} onSubmit={v => create.mutate(v)}/></DialogContent></Dialog>
  </>;
}

function ReviewQueue() {
  const t = useAuditText(); const qc = useQueryClient();
  const [notes, setNotes] = useState<Record<string, string>>({});
  const s = useQuery({ queryKey: ['submissions'], queryFn: listSubmissions });
  const review = useMutation({ mutationFn: (a: { id: string; ok: boolean }) => reviewSubmission(a.id, a.ok, notes[a.id] ?? ''), onSuccess: () => { toast.success(t('Review recorded', 'تم تسجيل المراجعة')); qc.invalidateQueries(); }, onError: e => toast.error(e.message) });
  if (s.isLoading) return <p role="status" className="text-sm text-muted-foreground">{t('Loading…', 'جارٍ التحميل…')}</p>;
  if (s.isError) return <p role="alert" className="text-sm text-destructive">{s.error.message}</p>;
  const pending = (s.data ?? []).filter(x => x.status === 'pending');
  if (!pending.length) return <p className="rounded-lg border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">{t('No pending submissions.', 'لا اقتراحات معلقة.')}</p>;
  return <div className="space-y-3">{pending.map(x => { const snap = x.proposed_snapshot as { title_en?: string; source_reference?: string; license_name?: string }; return <article key={x.id} className="rounded-lg border bg-card p-4"><h3 className="font-semibold">{snap.title_en}</h3><p className="mt-1 text-xs text-muted-foreground">{t('Source', 'المصدر')}: {snap.source_reference || '—'} · {t('Licence', 'الترخيص')}: {snap.license_name || '—'}</p><Field label={t('Reviewer note', 'ملاحظة المراجع')}><input className="audit-input mt-2" value={notes[x.id] ?? ''} onChange={e => setNotes({ ...notes, [x.id]: e.target.value })}/></Field><div className="mt-3 flex gap-2"><Button size="sm" disabled={review.isPending} onClick={() => review.mutate({ id: x.id, ok: true })}>{t('Approve & publish', 'اعتماد ونشر')}</Button><Button size="sm" variant="outline" disabled={review.isPending} onClick={() => review.mutate({ id: x.id, ok: false })}>{t('Reject', 'رفض')}</Button></div></article>; })}</div>;
}

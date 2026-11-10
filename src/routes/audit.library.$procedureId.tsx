import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { ArrowLeft, Copy, Pencil, Send, Trash2, ClipboardPlus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { snapshotForEngagement } from '@/lib/procedure-library';
import { getProcedure, listVersions, updatePrivate, deletePrivate, copyToPrivate, submitForPublic } from '@/components/audit/library/data';
import { ProcedureForm } from '@/components/audit/library/ProcedureForm';
import { SignInGate } from '@/components/audit/library/SignInGate';
import { useAudit } from '@/components/audit/AuditContext';
import { Badge, Field, useAuditText } from '@/components/audit/shared';
import { useLang } from '@/lib/i18n';

export const Route = createFileRoute('/audit/library/$procedureId')({
  head: () => ({ meta: [
    { title: 'Procedure details — CFO Insight audit workspace' },
    { name: 'description', content: 'Audit procedure steps, objectives, risks, evidence, source and version.' },
    { property: 'og:title', content: 'Procedure details — CFO Insight' },
    { property: 'og:description', content: 'Audit procedure details and version history.' },
  ] }),
  component: () => <SignInGate>{() => <Detail/>}</SignInGate>,
});

function Detail() {
  const { procedureId } = Route.useParams(); const t = useAuditText(); const { lang } = useLang();
  const qc = useQueryClient(); const navigate = useNavigate(); const { engagements, update } = useAudit();
  const [editing, setEditing] = useState(false); const [adding, setAdding] = useState(false); const [target, setTarget] = useState(engagements[0]?.id ?? '');
  const p = useQuery({ queryKey: ['procedure', procedureId], queryFn: () => getProcedure(procedureId) });
  const versions = useQuery({ queryKey: ['versions', procedureId], queryFn: () => listVersions(procedureId) });
  const done = (msg: string) => { toast.success(msg); qc.invalidateQueries(); };
  const save = useMutation({ mutationFn: (v: Parameters<typeof updatePrivate>[1]) => updatePrivate(procedureId, v), onSuccess: () => { setEditing(false); done(t('Saved as a new version', 'حُفظ كإصدار جديد')); }, onError: e => toast.error(e.message) });
  const remove = useMutation({ mutationFn: () => deletePrivate(procedureId), onSuccess: () => { qc.invalidateQueries(); navigate({ to: '/audit/library' }); }, onError: e => toast.error(e.message) });
  const copy = useMutation({ mutationFn: () => copyToPrivate(procedureId), onSuccess: id => { done(t('Copied to My procedures', 'نُسخ إلى إجراءاتي')); navigate({ to: '/audit/library/$procedureId', params: { procedureId: id } }); }, onError: e => toast.error(e.message) });
  const submit = useMutation({ mutationFn: () => submitForPublic(procedureId), onSuccess: () => done(t('Submitted for administrator review', 'أُرسل لمراجعة المسؤول')), onError: e => toast.error(e.message) });
  if (p.isLoading) return <p role="status" className="text-sm text-muted-foreground">{t('Loading…', 'جارٍ التحميل…')}</p>;
  if (p.isError) return <p role="alert" className="text-sm text-destructive">{p.error.message}</p>;
  const r = p.data;
  if (!r) return <div className="rounded-lg border bg-card p-8 text-center"><p>{t('Procedure not found or not accessible.', 'الإجراء غير موجود أو غير متاح.')}</p><Button asChild variant="link"><Link to="/audit/library">{t('Back to library', 'العودة للمكتبة')}</Link></Button></div>;
  const ar = lang === 'ar';
  const pick = (en: string, a: string) => (ar && a) ? a : en;
  const eng = engagements.find(e => e.id === target);
  function addToEngagement() {
    if (!eng || !r) return;
    const snap = snapshotForEngagement(r, `P-${String(eng.procedures.length + 1).padStart(2, '0')}`, eng.risks[0]?.id ?? '', eng.team[0] ?? 'Demo preparer');
    update(eng.id, old => ({ ...old, procedures: [...old.procedures, snap] }));
    setAdding(false); toast.success(t('Fixed copy added to the demo engagement (not saved)', 'أُضيفت نسخة ثابتة إلى المهمة التجريبية (غير محفوظة)'));
  }
  const section = (title: string, body: React.ReactNode) => <section className="rounded-lg border bg-card p-5"><h2 className="mb-2 text-sm font-semibold">{title}</h2>{body}</section>;
  const list = (items: string[]) => items.length ? <ol className="list-decimal space-y-1 ps-5 text-sm">{items.map((s, i) => <li key={i}>{s}</li>)}</ol> : <p className="text-sm text-muted-foreground">{t('None recorded', 'لا شيء مسجل')}</p>;
  return <div className="space-y-4">
    <Button asChild variant="ghost" size="sm"><Link to="/audit/library"><ArrowLeft className="rtl:rotate-180"/>{t('Library', 'المكتبة')}</Link></Button>
    <div className="flex flex-wrap items-start justify-between gap-3"><div><div className="flex gap-2"><Badge>{r.visibility === 'public' ? t('Public', 'عام') : t('Private', 'خاص')}</Badge><Badge tone={r.review_status === 'approved' ? 'success' : 'neutral'}>{r.review_status}</Badge><Badge>v{r.version}</Badge></div><h1 className="mt-2 text-2xl font-semibold">{pick(r.title_en, r.title_ar)}</h1></div>
      <div className="flex flex-wrap gap-2">
        {r.visibility === 'public' ? <Button size="sm" onClick={() => copy.mutate()} disabled={copy.isPending}><Copy/>{t('Copy to My procedures', 'نسخ إلى إجراءاتي')}</Button> : <>
          <Button size="sm" variant="outline" onClick={() => setEditing(true)}><Pencil/>{t('Edit', 'تعديل')}</Button>
          <Button size="sm" variant="outline" onClick={() => submit.mutate()} disabled={submit.isPending}><Send/>{t('Suggest for public library', 'اقتراح للمكتبة العامة')}</Button>
          <Button size="sm" variant="outline" onClick={() => { if (confirm(t('Delete this private procedure?', 'حذف هذا الإجراء الخاص؟'))) remove.mutate(); }}><Trash2/>{t('Delete', 'حذف')}</Button></>}
        <Button size="sm" variant="outline" onClick={() => setAdding(true)}><ClipboardPlus/>{t('Add to engagement', 'إضافة إلى مهمة')}</Button>
      </div></div>
    <div className="grid gap-4 md:grid-cols-2">
      {section(t('Objective', 'الهدف'), <p className="text-sm">{pick(r.objective_en, r.objective_ar) || '—'}</p>)}
      {section(t('Evidence required', 'الأدلة المطلوبة'), <p className="text-sm">{pick(r.evidence_en, r.evidence_ar) || '—'}</p>)}
      {section(t('Steps', 'الخطوات'), list(r.steps))}
      {section(t('Related risks', 'المخاطر المرتبطة'), list(r.risks))}
      {section(t('Classification', 'التصنيف'), <p className="text-sm">{[r.domain, r.process, r.sector, r.test_type].filter(Boolean).join(' · ') || '—'}</p>)}
      {section(t('Source & licence', 'المصدر والترخيص'), <div className="text-sm"><p>{r.source_type} · {r.source_reference || '—'}</p><p className="mt-1">{r.license_name || t('No licence recorded', 'لا ترخيص مسجل')}{r.license_notes && ` — ${r.license_notes}`}</p>{r.source_procedure_id && <p className="mt-1 text-xs text-muted-foreground">{t('Copied from public procedure version', 'منسوخ من إصدار الإجراء العام')} v{r.source_version}</p>}</div>)}
      {section(t('Version history', 'سجل الإصدارات'), versions.data?.length ? <ul className="text-sm">{versions.data.map(v => <li key={v.version}>v{v.version} · {new Date(v.changed_at).toLocaleString(ar ? 'ar' : 'en')}</li>)}</ul> : <p className="text-sm text-muted-foreground">—</p>)}
    </div>
    <Dialog open={editing} onOpenChange={setEditing}><DialogContent className="max-h-[90dvh] max-w-3xl overflow-y-auto"><DialogTitle>{t('Edit private procedure', 'تعديل الإجراء الخاص')}</DialogTitle><DialogDescription>{t('Each save creates a new version. Engagement copies are not changed.', 'كل حفظ ينشئ إصدارًا جديدًا. لا تتغير النسخ في المهام.')}</DialogDescription><ProcedureForm initial={r} busy={save.isPending} onSubmit={v => save.mutate(v)}/></DialogContent></Dialog>
    <Dialog open={adding} onOpenChange={setAdding}><DialogContent><DialogTitle>{t('Add to engagement', 'إضافة إلى مهمة')}</DialogTitle><DialogDescription>{t('A fixed copy is added to the demo engagement. Demo engagements are not saved and reset on reload.', 'تُضاف نسخة ثابتة إلى المهمة التجريبية. المهام التجريبية غير محفوظة وتُمسح عند إعادة التحميل.')}</DialogDescription><Field label={t('Engagement', 'المهمة')}><select className="audit-input" value={target} onChange={e => setTarget(e.target.value)}>{engagements.map(e => <option key={e.id} value={e.id}>{e.client}{e.name ? ` · ${e.name}` : ''}</option>)}</select></Field><Button onClick={addToEngagement} disabled={!eng}>{t('Add fixed copy', 'إضافة نسخة ثابتة')}</Button></DialogContent></Dialog>
  </div>;
}

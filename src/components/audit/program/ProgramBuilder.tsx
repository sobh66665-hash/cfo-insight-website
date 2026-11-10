import { useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { toast } from 'sonner';
import { AlertTriangle, CheckSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import type { LibraryRow } from '@/lib/procedure-library';
import { needsConfirmation, suggestProcedures, type ScopeFilters } from '@/lib/audit-files';
import { approveProgram, listWorkspaces } from '@/components/audit/library/data';
import { Badge, Field, useAuditText } from '@/components/audit/shared';

/** Suggests procedures from the current filters; approving snapshots the selection into a new draft audit file. */
export function ProgramBuilder({ rows, filters, userId }: { rows: LibraryRow[]; filters: ScopeFilters; userId: string }) {
  const t = useAuditText(); const navigate = useNavigate();
  const ws = useQuery({ queryKey: ['workspaces', userId], queryFn: listWorkspaces });
  const editable = (ws.data ?? []).filter(w => w.role === 'owner' || w.role === 'editor');
  const [org, setOrg] = useState('');
  useEffect(() => { if (!org && editable.length) setOrg((editable.find(w => w.is_personal) ?? editable[0])!.id); }, [editable, org]);
  const [selected, setSelected] = useState<string[]>([]);
  const [review, setReview] = useState(false); const [confirm, setConfirm] = useState(false); const [title, setTitle] = useState('');
  const key = useRef(crypto.randomUUID());
  const { pool, exact, broader } = useMemo(() => suggestProcedures(rows, org, filters), [rows, org, filters]);
  useEffect(() => { setSelected(s => s.filter(id => pool.some(r => r.id === id))); }, [pool]);
  const chosen = selected.map(id => pool.find(r => r.id === id)).filter(Boolean) as LibraryRow[];
  const unreviewed = chosen.filter(needsConfirmation);
  const approve = useMutation({
    mutationFn: () => approveProgram({ org, scope: { ...filters }, ids: selected, key: key.current, confirm, title }),
    onSuccess: id => { toast.success(t('Audit program approved — draft audit file created', 'اعتُمد برنامج التدقيق وأُنشئ ملف تدقيق مسودة')); key.current = crypto.randomUUID(); setReview(false); navigate({ to: '/audit/files/$engagementId', params: { engagementId: id } }); },
    onError: e => toast.error(e.message),
  });
  const toggle = (id: string) => setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
  const list = (items: LibraryRow[]) => <ul className="divide-y rounded-lg border bg-card">{items.map(r => <li key={r.id}><label className="flex cursor-pointer items-start gap-3 p-3 hover:bg-muted/40"><input type="checkbox" className="mt-1 h-4 w-4" checked={selected.includes(r.id)} onChange={() => toggle(r.id)}/><span className="min-w-0 flex-1"><span className="block font-medium">{r.title_en}</span>{r.title_ar && <span className="block text-xs text-muted-foreground" dir="rtl">{r.title_ar}</span>}<span className="mt-1 flex flex-wrap gap-1.5 text-xs">{r.visibility === 'public' ? <Badge tone="success">{t('Public · approved', 'عام · معتمد')}</Badge> : needsConfirmation(r) ? <Badge tone="warning">{t('Private · not reviewed', 'خاص · غير مراجَع')}</Badge> : <Badge>{t('Private · approved', 'خاص · معتمد')}</Badge>}<Badge>v{r.version}</Badge>{[r.domain, r.process, r.test_type].filter(Boolean).map(x => <Badge key={x}>{x}</Badge>)}</span></span></label></li>)}</ul>;

  if (ws.isLoading) return <p role="status" className="text-sm text-muted-foreground">{t('Loading…', 'جارٍ التحميل…')}</p>;
  if (ws.isError) return <p role="alert" className="text-sm text-destructive">{ws.error.message}</p>;
  if (!editable.length) return <p className="rounded-lg border border-dashed bg-card p-6 text-sm text-muted-foreground">{t('You need owner or editor access in a workspace to build an audit program.', 'تحتاج صلاحية مالك أو محرر في مساحة عمل لبناء برنامج تدقيق.')}</p>;
  return <div className="space-y-4">
    <div className="flex flex-wrap items-end gap-3">{editable.length > 1 && <Field label={t('Workspace', 'مساحة العمل')}><select className="audit-input" value={org} onChange={e => { setOrg(e.target.value); setSelected([]); }}>{editable.map(w => <option key={w.id} value={w.id}>{w.name} ({w.role})</option>)}</select></Field>}
      <p role="status" aria-live="polite" className="text-xs text-muted-foreground">{t(`${exact.length} matching · ${broader.length} broader · ${selected.length} selected`, `${exact.length} مطابقة · ${broader.length} أوسع · ${selected.length} مختارة`)}</p></div>
    {pool.length === 0 ? <div className="rounded-lg border border-dashed bg-card p-6 text-sm text-muted-foreground"><p className="font-medium text-foreground">{t('No procedures available to suggest yet.', 'لا توجد إجراءات متاحة للاقتراح بعد.')}</p><p className="mt-1">{t('Suggestions come only from approved public procedures and your workspace’s private procedures — nothing is generated. Add a private procedure with “New private procedure”, or submit one for public library review.', 'تأتي الاقتراحات فقط من الإجراءات العامة المعتمدة والإجراءات الخاصة بمساحتك — لا يُولَّد أي شيء. أضف إجراءً خاصًا عبر «إجراء خاص جديد» أو أرسل إجراءً لمراجعة المكتبة العامة.')}</p></div>
      : <>
        <section aria-label={t('Matching procedures', 'الإجراءات المطابقة')}><h3 className="mb-2 text-sm font-semibold">{t('Matching your scope', 'مطابقة لنطاقك')}</h3>{exact.length ? list(exact) : <p className="rounded-lg border border-dashed bg-card p-4 text-sm text-muted-foreground">{t('No exact matches for these filters.', 'لا توجد مطابقات تامة لهذه الفلاتر.')}</p>}</section>
        {broader.length > 0 && <section aria-label={t('Broader matches', 'مطابقات أوسع')}><h3 className="mb-2 text-sm font-semibold">{t('Broader matches (general or unclassified fields)', 'مطابقات أوسع (حقول عامة أو غير مصنفة)')}</h3>{list(broader)}</section>}
      </>}
    <div className="sticky bottom-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-card p-3 shadow-soft"><span className="text-sm">{t(`${selected.length} procedure(s) selected`, `${selected.length} إجراء مختار`)}</span><Button disabled={!selected.length} onClick={() => { setConfirm(false); setReview(true); }}><CheckSquare/>{t('Review & approve program', 'مراجعة واعتماد البرنامج')}</Button></div>
    <Dialog open={review} onOpenChange={o => !approve.isPending && setReview(o)}><DialogContent className="max-h-[90dvh] max-w-2xl overflow-y-auto"><DialogTitle>{t('Approve audit program', 'اعتماد برنامج التدقيق')}</DialogTitle><DialogDescription>{t('A fixed copy of each selected procedure and its version is saved to a new draft audit file. Library procedures and their review status are not changed.', 'تُحفظ نسخة ثابتة من كل إجراء مختار وإصداره في ملف تدقيق مسودة جديد. لا تتغير إجراءات المكتبة ولا حالة مراجعتها.')}</DialogDescription>
      <ol className="my-3 list-decimal space-y-1 ps-5 text-sm">{chosen.map(r => <li key={r.id}>{r.title_en} <span className="text-xs text-muted-foreground">v{r.version} · {r.visibility}{needsConfirmation(r) ? ` · ${t('not reviewed', 'غير مراجَع')}` : ''}</span> <Button size="sm" variant="link" onClick={() => toggle(r.id)}>{t('Remove', 'إزالة')}</Button></li>)}</ol>
      <Field label={t('Audit file title (optional, can be set later)', 'عنوان ملف التدقيق (اختياري، يمكن تعيينه لاحقًا)')}><input className="audit-input" maxLength={200} value={title} onChange={e => setTitle(e.target.value)}/></Field>
      {unreviewed.length > 0 && <label className="mt-3 flex items-start gap-2 rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-sm"><input type="checkbox" className="mt-1" checked={confirm} onChange={e => setConfirm(e.target.checked)}/><span><AlertTriangle className="inline h-4 w-4"/> {t(`${unreviewed.length} private procedure(s) have not been reviewed. I confirm using them in this workspace's audit file only; this does not approve them.`, `${unreviewed.length} من الإجراءات الخاصة لم تُراجَع. أؤكد استخدامها في ملف تدقيق هذه المساحة فقط، ولا يعني ذلك اعتمادها.`)}</span></label>}
      <p className="mt-3 text-xs text-muted-foreground">{t('Client and engagement data you enter next is stored in this workspace and visible to its members.', 'تُحفظ بيانات العميل والمهمة التي ستدخلها في هذه المساحة وتظهر لأعضائها.')}</p>
      <div className="mt-4 flex justify-end gap-2"><Button variant="outline" disabled={approve.isPending} onClick={() => setReview(false)}>{t('Cancel', 'إلغاء')}</Button><Button disabled={!chosen.length || approve.isPending || (unreviewed.length > 0 && !confirm)} onClick={() => approve.mutate()}>{approve.isPending ? t('Saving…', 'جارٍ الحفظ…') : t('Approve program', 'اعتماد البرنامج')}</Button></div>
    </DialogContent></Dialog>
  </div>;
}

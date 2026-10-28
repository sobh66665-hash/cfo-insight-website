import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Plus, FlaskConical } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { createEngagement, statuses, validateNewEngagement, type NewEngagementErrors, type NewEngagementInput } from '@/lib/audit-model';
import { useLang } from '@/lib/i18n';
import { useAudit } from './AuditContext';
import { Field, statusArabic, useAuditText } from './shared';

const empty: NewEngagementInput = { client: '', sector: '', name: '', type: '', start: '2026-01-01', end: '2026-12-31', lead: '', team: '', status: 'Not started' };
const NEW = '__new__';

export function NewEngagementButton({ variant = 'default' }: { variant?: 'default' | 'outline' }) {
  const t = useAuditText(); const { lang } = useLang();
  const { engagements, add } = useAudit(); const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [clientChoice, setClientChoice] = useState(NEW);
  const [errors, setErrors] = useState<NewEngagementErrors>({});
  const clients = Array.from(new Map(engagements.map(e => [e.client, e.sector])).entries());
  const set = (patch: Partial<NewEngagementInput>) => setForm(f => ({ ...f, ...patch }));
  const err = (k: keyof NewEngagementInput) => errors[k] && <span id={`ne-${k}-err`} role="alert" className="text-xs font-normal text-destructive">{lang === 'ar' ? errors[k]!.ar : errors[k]!.en}</span>;
  const aria = (k: keyof NewEngagementInput) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `ne-${k}-err` : undefined });
  const reset = () => { setForm(empty); setClientChoice(NEW); setErrors({}); };
  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const found = validateNewEngagement(form); setErrors(found);
    if (Object.keys(found).length) return;
    const created = createEngagement(form, engagements.map(e => e.id));
    add(created); setOpen(false); reset();
    toast.success(t(`Demo engagement created for ${created.client}`, `تم إنشاء مهمة تجريبية للعميل ${created.client}`), { description: t('Stored in this browser session only.', 'محفوظة في هذه الجلسة فقط.') });
    navigate({ to: '/audit/engagements/$engagementId', params: { engagementId: created.id }, search: { tab: 'overview' } });
  };
  return <>
    <Button variant={variant} onClick={() => setOpen(true)}><Plus/>{t('New Audit Engagement', 'إنشاء مهمة مراجعة')}</Button>
    <Dialog open={open} onOpenChange={o => { setOpen(o); if (!o) reset(); }}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogTitle>{t('New audit engagement', 'إنشاء مهمة مراجعة')}</DialogTitle>
        <DialogDescription>{t('Creates a synthetic engagement in this session only.', 'ينشئ مهمة مصطنعة في هذه الجلسة فقط.')}</DialogDescription>
        <div role="note" className="flex gap-2 rounded-md bg-audit-warning-soft p-3 text-xs text-audit-warning"><FlaskConical size={14} className="mt-0.5 shrink-0"/>{t('Prototype: use fictional names only. Do not enter or upload real client or financial data. Nothing is saved after reload.', 'نموذج أولي: استخدم أسماء خيالية فقط. لا تُدخل أو ترفع بيانات عملاء أو بيانات مالية حقيقية. لا يُحفظ شيء بعد إعادة التحميل.')}</div>
        <form noValidate className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
          <Field label={t('Client', 'العميل')}><select className="audit-input" value={clientChoice} onChange={ev => { const v = ev.target.value; setClientChoice(v); const c = clients.find(([name]) => name === v); set(c ? { client: c[0], sector: c[1] } : { client: '', sector: '' }); }}><option value={NEW}>{t('+ New demo client', '+ عميل تجريبي جديد')}</option>{clients.map(([name]) => <option key={name} value={name}>{name}</option>)}</select></Field>
          {clientChoice === NEW ? <Field label={t('New client name *', 'اسم العميل الجديد *')}><input className="audit-input" maxLength={120} value={form.client} onChange={ev => set({ client: ev.target.value })} placeholder={t('e.g. Demo Holdings', 'مثال: شركة تجريبية')} {...aria('client')}/>{err('client')}</Field> : <div className="hidden sm:block"/>}
          {clientChoice === NEW && <Field label={t('Sector (optional)', 'القطاع (اختياري)')}><input className="audit-input" maxLength={80} value={form.sector} onChange={ev => set({ sector: ev.target.value })}/></Field>}
          <Field label={t('Engagement name *', 'اسم المهمة *')}><input className="audit-input" maxLength={150} value={form.name} onChange={ev => set({ name: ev.target.value })} placeholder={t('e.g. FY2026 statutory audit', 'مثال: التدقيق النظامي 2026')} {...aria('name')}/>{err('name')}</Field>
          <Field label={t('Audit type *', 'نوع التدقيق *')}><select className="audit-input" value={form.type} onChange={ev => set({ type: ev.target.value as NewEngagementInput['type'] })} {...aria('type')}><option value="">{t('Select…', 'اختر…')}</option><option value="External">{t('External audit', 'تدقيق خارجي')}</option><option value="Internal">{t('Internal audit', 'تدقيق داخلي')}</option></select>{err('type')}</Field>
          <Field label={t('Initial status', 'الحالة الأولية')}><select className="audit-input" value={form.status} onChange={ev => set({ status: ev.target.value as NewEngagementInput['status'] })}>{statuses.map(s => <option key={s} value={s}>{lang === 'ar' ? statusArabic[s] : s}</option>)}</select></Field>
          <Field label={t('Fiscal period start *', 'بداية الفترة المالية *')}><input type="date" className="audit-input" value={form.start} onChange={ev => set({ start: ev.target.value })} {...aria('start')}/>{err('start')}</Field>
          <Field label={t('Fiscal period end *', 'نهاية الفترة المالية *')}><input type="date" className="audit-input" value={form.end} onChange={ev => set({ end: ev.target.value })} {...aria('end')}/>{err('end')}</Field>
          <Field label={t('Engagement lead *', 'قائد المهمة *')}><input className="audit-input" maxLength={80} list="ne-team" value={form.lead} onChange={ev => set({ lead: ev.target.value })} {...aria('lead')}/>{err('lead')}</Field>
          <Field label={t('Team members (comma separated)', 'أعضاء الفريق (مفصولون بفواصل)')}><input className="audit-input" value={form.team} onChange={ev => set({ team: ev.target.value })} placeholder="Omar Hassan, Sara Ali" {...aria('team')}/>{err('team')}</Field>
          <datalist id="ne-team">{['Mariam Adel', 'Omar Hassan', 'Sara Ali'].map(n => <option key={n} value={n}/>)}</datalist>
          <div className="col-span-full flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setOpen(false)}>{t('Cancel', 'إلغاء')}</Button><Button type="submit">{t('Create demo engagement', 'إنشاء المهمة التجريبية')}</Button></div>
        </form>
      </DialogContent>
    </Dialog>
  </>;
}

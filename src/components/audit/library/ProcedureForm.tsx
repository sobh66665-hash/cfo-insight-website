import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { domains, processes, sectors, testTypes, sourceTypes, procedureSchema, linesToList, type ProcedureInput } from '@/lib/procedure-library';
import { Field, useAuditText } from '../shared';

export function ProcedureForm({ initial, onSubmit, busy }: { initial: ProcedureInput; onSubmit: (v: ProcedureInput) => void; busy: boolean }) {
  const t = useAuditText();
  const [v, setV] = useState({ ...initial, stepsText: initial.steps.join('\n'), risksText: initial.risks.join('\n') });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (k: string, val: string) => setV(prev => ({ ...prev, [k]: val }));
  function submit(e: React.FormEvent) {
    e.preventDefault();
    const { stepsText, risksText, ...rest } = v;
    const r = procedureSchema.safeParse({ ...rest, steps: linesToList(stepsText), risks: linesToList(risksText) });
    if (!r.success) { setErrors(Object.fromEntries(r.error.issues.map(i => [String(i.path[0]), i.message]))); return; }
    setErrors({}); onSubmit(r.data);
  }
  const input = (k: keyof typeof v, label: string, area = false) => <Field label={label}>{area ? <textarea rows={3} className="audit-input" value={v[k] as string} onChange={e => set(k, e.target.value)} aria-invalid={!!errors[k]}/> : <input className="audit-input" value={v[k] as string} onChange={e => set(k, e.target.value)} aria-invalid={!!errors[k]}/>}{errors[k] && <span role="alert" className="text-xs text-destructive">{errors[k]}</span>}</Field>;
  const select = (k: keyof typeof v, label: string, opts: readonly string[], blank = true) => <Field label={label}><select className="audit-input" value={v[k] as string} onChange={e => set(k, e.target.value)}>{blank && <option value="">{t('Not set', 'غير محدد')}</option>}{opts.map(o => <option key={o} value={o}>{o}</option>)}</select></Field>;
  return <form className="grid gap-4" onSubmit={submit} noValidate>
    <div className="grid gap-4 md:grid-cols-2">{input('title_en', t('Title (English) *', 'العنوان (إنجليزي) *'))}{input('title_ar', t('Title (Arabic)', 'العنوان (عربي)'))}{input('objective_en', t('Objective (English)', 'الهدف (إنجليزي)'), true)}{input('objective_ar', t('Objective (Arabic)', 'الهدف (عربي)'), true)}{input('evidence_en', t('Evidence required (English)', 'الأدلة المطلوبة (إنجليزي)'), true)}{input('evidence_ar', t('Evidence required (Arabic)', 'الأدلة المطلوبة (عربي)'), true)}{input('stepsText', t('Steps — one per line', 'الخطوات — سطر لكل خطوة'), true)}{input('risksText', t('Related risks — one per line', 'المخاطر المرتبطة — سطر لكل خطر'), true)}</div>
    <div className="grid gap-4 md:grid-cols-4">{select('domain', t('Domain', 'المجال'), domains)}{select('process', t('Process', 'العملية'), processes)}{select('sector', t('Sector', 'القطاع'), sectors)}{select('test_type', t('Test type', 'نوع الاختبار'), testTypes)}</div>
    <div className="grid gap-4 md:grid-cols-2">{select('source_type', t('Source type', 'نوع المصدر'), sourceTypes, false)}{input('source_reference', t('Source reference', 'مرجع المصدر'))}{input('license_name', t('Licence', 'الترخيص'))}{input('license_notes', t('Licence notes', 'ملاحظات الترخيص'))}</div>
    <p className="text-xs text-muted-foreground">{t('Only add content you have the right to use. Do not paste third-party material without permission.', 'أضف فقط محتوى لديك حق استخدامه. لا تنسخ مواد طرف ثالث دون إذن.')}</p>
    <Button type="submit" disabled={busy}>{busy ? t('Saving…', 'جارٍ الحفظ…') : t('Save procedure', 'حفظ الإجراء')}</Button>
  </form>;
}

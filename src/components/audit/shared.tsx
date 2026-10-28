import type { ReactNode } from 'react';
import { statuses, type Status } from '@/lib/audit-model';
import { useLang } from '@/lib/i18n';

export function useAuditText() { const { lang } = useLang(); return (en: string, ar: string) => lang === 'ar' ? ar : en; }
export const statusArabic: Record<Status, string> = { 'Not started': 'لم يبدأ', 'In progress': 'قيد التنفيذ', 'Ready for review': 'جاهز للمراجعة', 'Complete': 'مكتمل' };
export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'success' | 'warning' | 'danger' }) { return <span className={`audit-badge audit-badge-${tone}`}>{children}</span>; }
export function StatusBadge({ status }: { status: Status }) {
  const { lang } = useLang();
  return <Badge tone={status === 'Complete' ? 'success' : status === 'Ready for review' ? 'warning' : 'neutral'}>{lang === 'ar' ? statusArabic[status] : status}</Badge>;
}
export function StatusSelect({ value, onChange, label }: { value: Status; onChange: (status: Status) => void; label: string }) {
  const { lang } = useLang();
  return <select aria-label={label} className="audit-input min-w-36" value={value} onChange={e => onChange(e.target.value as Status)}>{statuses.map(s => <option key={s} value={s}>{lang === 'ar' ? statusArabic[s] : s}</option>)}</select>;
}
export function ProgressBar({ value }: { value: number }) { return <div className="flex min-w-28 items-center gap-3"><progress aria-label="Procedure completion" value={value} max={100} className="audit-progress" /><span className="w-10 text-xs tabular-nums text-muted-foreground">{value}%</span></div>; }
export function Table({ headers, children }: { headers: string[]; children: ReactNode }) { return <div className="overflow-x-auto"><table className="audit-table"><thead><tr>{headers.map(h => <th key={h}>{h}</th>)}</tr></thead><tbody>{children}</tbody></table></div>; }
export function SectionTitle({ title, body, action }: { title: string; body?: string; action?: ReactNode }) { return <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-semibold">{title}</h2>{body && <p className="mt-1 text-sm text-muted-foreground">{body}</p>}</div>{action}</div>; }
export function Field({ label, children }: { label: string; children: ReactNode }) { return <label className="grid gap-1.5 text-sm font-medium">{label}{children}</label>; }
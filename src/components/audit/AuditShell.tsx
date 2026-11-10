import { Link, Outlet, useRouterState } from '@tanstack/react-router';
import { useState } from 'react';
import { LayoutDashboard, BriefcaseBusiness, ArrowUpRight, PanelLeftClose, PanelLeftOpen, Languages, ShieldCheck, FlaskConical, ChevronRight, LibraryBig , FolderOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLang } from '@/lib/i18n';
import { AuditProvider } from './AuditContext';
import { useAuditText } from './shared';

export function AuditShell() {
  const [collapsed, setCollapsed] = useState(false);
  const { lang, setLang } = useLang();
  const t = useAuditText();
  const pathname = useRouterState({ select: s => s.location.pathname });
  return <AuditProvider><div className={`audit-workspace flex min-h-screen ${collapsed ? 'audit-collapsed' : ''}`}>
    <aside className="audit-sidebar flex shrink-0 flex-col border-e bg-card">
      <Link to="/audit" className="flex h-20 items-center gap-3 border-b px-5" aria-label="CFO Insight audit dashboard"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground"><ShieldCheck size={22}/></span><span className="audit-nav-label"><strong className="block text-lg">CFO Insight</strong><span className="text-xs text-muted-foreground">{t('Audit workspace', 'مساحة التدقيق')}</span></span></Link>
      <div className="audit-nav-label px-5 pb-2 pt-7 text-[11px] font-semibold uppercase text-muted-foreground">{t('Practice management', 'إدارة الممارسة')}</div>
      <nav aria-label={t('Audit navigation', 'التنقل في التدقيق')} className="space-y-1 px-3 py-2">
        {[{ to: '/audit' as const, label: t('Dashboard', 'لوحة التحكم'), Icon: LayoutDashboard, active: pathname === '/audit' || pathname === '/audit/' }, { to: '/audit/engagements' as const, label: t('Clients & engagements', 'العملاء والمهام'), Icon: BriefcaseBusiness, active: pathname.includes('engagements') }, { to: '/audit/library' as const, label: t('Procedure library', 'مكتبة الإجراءات'), Icon: LibraryBig, active: pathname.includes('library') }, { to: '/audit/files' as const, label: t('Saved audit files', 'ملفات التدقيق المحفوظة'), Icon: FolderOpen, active: pathname.includes('/audit/files') }].map(({ to, label, Icon, active }) => <Button key={to} asChild variant="ghost" className={`h-11 w-full justify-start px-3 ${active ? 'bg-audit-accent text-primary' : 'text-muted-foreground'}`}><Link to={to} title={label}><Icon/><span className="audit-nav-label">{label}</span></Link></Button>)}
      </nav>
      <div className="mt-auto p-3"><div className="audit-nav-label mb-4 rounded-md border border-dashed p-4"><FlaskConical size={20} className="text-primary"/><p className="mt-2 text-sm font-medium">{t('Synthetic demo workspace', 'مساحة تجريبية ببيانات مصطنعة')}</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{t('No real client data. Changes reset when this page is reloaded.', 'لا بيانات عملاء حقيقية. تُحذف التغييرات عند إعادة تحميل الصفحة.')}</p></div><Button asChild variant="ghost" className="w-full justify-start"><Link to="/"><ArrowUpRight/><span className="audit-nav-label">{t('Advisory website', 'موقع الاستشارات')}</span></Link></Button></div>
    </aside>
    <div className="min-w-0 flex-1"><header className="flex min-h-20 flex-wrap items-center justify-between gap-3 border-b bg-card px-4 md:px-8"><div className="flex items-center gap-3"><Button variant="ghost" size="icon" title={t('Toggle sidebar', 'تبديل الشريط الجانبي')} aria-label="Toggle audit sidebar" onClick={() => setCollapsed(v => !v)}>{collapsed ? <PanelLeftOpen/> : <PanelLeftClose/>}</Button><span className="text-sm text-muted-foreground">{t('Workspace', 'مساحة العمل')}</span><ChevronRight size={14} className="text-muted-foreground rtl:rotate-180"/><span className="text-sm font-medium">{pathname.includes('engagements') ? t('Engagements', 'المهام') : t('Overview', 'نظرة عامة')}</span></div><div className="flex items-center gap-3"><span className="hidden text-xs text-muted-foreground sm:inline">{t('Demo snapshot · 28 Oct 2026', 'لقطة تجريبية · 28 أكتوبر 2026')}</span><Button size="sm" variant="outline" onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}><Languages/>{lang === 'en' ? 'العربية' : 'English'}</Button><span className="grid h-8 w-8 place-items-center rounded-full bg-secondary text-xs font-semibold" title="Synthetic team member">MA</span></div></header>
      <div role="note" className="flex items-start gap-2 border-b bg-audit-warning-soft px-5 py-2.5 text-xs text-audit-warning md:px-8"><FlaskConical size={14} className="mt-0.5 shrink-0"/><span>{t('Saved clients and audit files are stored in your organization workspace; access depends on your workspace membership and role. Demo engagements are synthetic and clear on reload. Workpapers, evidence, test execution and final reports are not yet available for saved files.', 'العملاء وملفات التدقيق المحفوظة تُخزَّن في مساحة عمل مؤسستك، والوصول إليها حسب عضويتك ودورك في المساحة. المهام التجريبية بيانات مصطنعة تُمسح عند إعادة التحميل. أوراق العمل والأدلة وتنفيذ الاختبارات والتقارير النهائية غير متاحة بعد للملفات المحفوظة.')}</span></div>
      <div className="mx-auto max-w-[1600px] p-5 md:p-8"><Outlet/></div>
    </div>
  </div></AuditProvider>;
}
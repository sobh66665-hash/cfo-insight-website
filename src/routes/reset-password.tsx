import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { useLang } from '@/lib/i18n';

export const Route = createFileRoute('/reset-password')({
  head: () => ({ meta: [
    { title: 'Set password — CFO Insight' },
    { name: 'description', content: 'Set a password for your invited CFO Insight library account.' },
    { property: 'og:title', content: 'Set password — CFO Insight' },
    { property: 'og:description', content: 'Set or reset your account password.' },
    { name: 'robots', content: 'noindex' },
  ] }),
  component: ResetPassword,
});

/** Handles both invitation and password-recovery links; the link itself provides the session. */
function ResetPassword() {
  const { lang } = useLang(); const t = (en: string, ar: string) => lang === 'ar' ? ar : en;
  const navigate = useNavigate();
  const [msg, setMsg] = useState<{ tone: 'error' | 'ok'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget); const pw = String(fd.get('password') ?? ''); const pw2 = String(fd.get('confirm') ?? '');
    if (pw.length < 8 || pw.length > 72) { setMsg({ tone: 'error', text: t('Use 8–72 characters.', 'استخدم 8 إلى 72 حرفًا.') }); return; }
    if (pw !== pw2) { setMsg({ tone: 'error', text: t('Passwords do not match.', 'كلمتا المرور غير متطابقتين.') }); return; }
    setBusy(true); const { error } = await supabase.auth.updateUser({ password: pw }); setBusy(false);
    if (error) { setMsg({ tone: 'error', text: t('The link is invalid or expired. Request a new one.', 'الرابط غير صالح أو منتهي. اطلب رابطًا جديدًا.') }); return; }
    navigate({ to: '/audit/library' });
  }
  return <section className="container-page grid min-h-[70vh] place-items-center py-16">
    <div className="w-full max-w-md rounded-2xl border bg-card p-8 shadow-soft">
      <h1 className="text-3xl font-semibold">{t('Set your password', 'عيّن كلمة المرور')}</h1>
      <form noValidate onSubmit={submit} className="mt-6 space-y-4">
        <label className="grid gap-1.5 text-sm font-medium">{t('New password', 'كلمة مرور جديدة')}<input name="password" type="password" autoComplete="new-password" className="h-11 rounded-md border bg-background px-3"/></label>
        <label className="grid gap-1.5 text-sm font-medium">{t('Confirm password', 'تأكيد كلمة المرور')}<input name="confirm" type="password" autoComplete="new-password" className="h-11 rounded-md border bg-background px-3"/></label>
        {msg && <p role={msg.tone === 'error' ? 'alert' : 'status'} className="text-sm text-destructive">{msg.text}</p>}
        <Button type="submit" className="w-full" disabled={busy}>{busy ? t('Please wait…', 'يرجى الانتظار…') : t('Save password', 'حفظ كلمة المرور')}</Button>
      </form>
    </div>
  </section>;
}

import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { useLang } from '@/lib/i18n';

export const Route = createFileRoute('/auth')({
  head: () => ({ meta: [
    { title: 'Sign in — CFO Insight procedure library' },
    { name: 'description', content: 'Sign in to the CFO Insight audit procedure library.' },
    { property: 'og:title', content: 'Sign in — CFO Insight' },
    { property: 'og:description', content: 'Access the audit procedure library.' },
    { name: 'robots', content: 'noindex' },
  ] }),
  component: AuthPage,
});

const schema = z.object({ email: z.string().trim().email(), password: z.string().min(8).max(72) });

function AuthPage() {
  const { lang } = useLang(); const t = (en: string, ar: string) => lang === 'ar' ? ar : en;
  const navigate = useNavigate();
  const [mode, setMode] = useState<'in' | 'reset'>('in');
  const [msg, setMsg] = useState<{ tone: 'error' | 'ok'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setMsg(null);
    const form = Object.fromEntries(new FormData(e.currentTarget));
    if (mode === 'reset') {
      const em = z.string().trim().email().safeParse(form['email']);
      if (!em.success) { setMsg({ tone: 'error', text: t('Enter a valid email.', 'أدخل بريدًا صحيحًا.') }); return; }
      setBusy(true); const { error } = await supabase.auth.resetPasswordForEmail(em.data, { redirectTo: `${window.location.origin}/reset-password` }); setBusy(false);
      void error; setMsg({ tone: 'ok', text: t('If this account exists, a reset link has been sent. If nothing arrives, wait a few minutes and try again.', 'إن كان الحساب موجودًا فقد أُرسل رابط إعادة التعيين. إن لم يصل شيء فانتظر بضع دقائق ثم أعد المحاولة.') }); return;
    }
    const parsed = schema.safeParse(form);
    if (!parsed.success) { setMsg({ tone: 'error', text: t('Enter a valid email and a password of at least 8 characters.', 'أدخل بريدًا صحيحًا وكلمة مرور من 8 أحرف على الأقل.') }); return; }
    setBusy(true);
    const { email, password } = parsed.data;
    const res = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (res.error) { setMsg({ tone: 'error', text: t('Sign-in failed. Check your email and password.', 'فشل تسجيل الدخول. تحقق من البريد وكلمة المرور.') }); return; }
    navigate({ to: '/audit/library' });
  }
  return <section className="container-page grid min-h-[70vh] place-items-center py-16">
    <div className="w-full max-w-md rounded-2xl border bg-card p-8 shadow-soft">
      <h1 className="text-3xl font-semibold">{mode === 'in' ? t('Sign in', 'تسجيل الدخول') : t('Reset password', 'إعادة تعيين كلمة المرور')}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{t('Invitation only — for the audit procedure library. Accounts are created by an administrator. Do not store real client data.', 'بالدعوة فقط — لمكتبة إجراءات التدقيق. ينشئ المسؤول الحسابات. لا تحفظ بيانات عملاء حقيقية.')}</p>
      <form noValidate onSubmit={submit} className="mt-6 space-y-4">
        <label className="grid gap-1.5 text-sm font-medium">{t('Email', 'البريد الإلكتروني')}<input name="email" type="email" autoComplete="email" required className="h-11 rounded-md border bg-background px-3"/></label>
        {mode === 'in' && <label className="grid gap-1.5 text-sm font-medium">{t('Password', 'كلمة المرور')}<input name="password" type="password" autoComplete="current-password" required minLength={8} className="h-11 rounded-md border bg-background px-3"/></label>}
        {msg && <p role={msg.tone === 'error' ? 'alert' : 'status'} className={`text-sm ${msg.tone === 'error' ? 'text-destructive' : 'text-primary'}`}>{msg.text}</p>}
        <Button type="submit" className="w-full" disabled={busy}>{busy ? t('Please wait…', 'يرجى الانتظار…') : mode === 'in' ? t('Sign in', 'دخول') : t('Send reset link', 'إرسال الرابط')}</Button>
      </form>
      <button type="button" className="mt-4 text-sm text-primary underline" onClick={() => { setMode(mode === 'in' ? 'reset' : 'in'); setMsg(null); }}>{mode === 'in' ? t('Forgot password?', 'نسيت كلمة المرور؟') : t('Back to sign in', 'العودة لتسجيل الدخول')}</button>
    </div>
  </section>;
}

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
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [msg, setMsg] = useState<{ tone: 'error' | 'ok'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setMsg(null);
    const parsed = schema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!parsed.success) { setMsg({ tone: 'error', text: t('Enter a valid email and a password of at least 8 characters.', 'أدخل بريدًا صحيحًا وكلمة مرور من 8 أحرف على الأقل.') }); return; }
    setBusy(true);
    const { email, password } = parsed.data;
    const res = mode === 'in' ? await supabase.auth.signInWithPassword({ email, password }) : await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/audit/library` } });
    setBusy(false);
    if (res.error) { setMsg({ tone: 'error', text: res.error.message }); return; }
    if (mode === 'up' && !res.data.session) { setMsg({ tone: 'ok', text: t('Check your email to confirm your account, then sign in.', 'تحقق من بريدك لتأكيد الحساب ثم سجّل الدخول.') }); return; }
    navigate({ to: '/audit/library' });
  }
  return <section className="container-page grid min-h-[70vh] place-items-center py-16">
    <div className="w-full max-w-md rounded-2xl border bg-card p-8 shadow-soft">
      <h1 className="text-3xl font-semibold">{mode === 'in' ? t('Sign in', 'تسجيل الدخول') : t('Create account', 'إنشاء حساب')}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{t('For the audit procedure library only. Do not store real client data.', 'لمكتبة إجراءات التدقيق فقط. لا تحفظ بيانات عملاء حقيقية.')}</p>
      <form noValidate onSubmit={submit} className="mt-6 space-y-4">
        <label className="grid gap-1.5 text-sm font-medium">{t('Email', 'البريد الإلكتروني')}<input name="email" type="email" autoComplete="email" required className="h-11 rounded-md border bg-background px-3"/></label>
        <label className="grid gap-1.5 text-sm font-medium">{t('Password', 'كلمة المرور')}<input name="password" type="password" autoComplete={mode === 'in' ? 'current-password' : 'new-password'} required minLength={8} className="h-11 rounded-md border bg-background px-3"/></label>
        {msg && <p role={msg.tone === 'error' ? 'alert' : 'status'} className={`text-sm ${msg.tone === 'error' ? 'text-destructive' : 'text-primary'}`}>{msg.text}</p>}
        <Button type="submit" className="w-full" disabled={busy}>{busy ? t('Please wait…', 'يرجى الانتظار…') : mode === 'in' ? t('Sign in', 'دخول') : t('Create account', 'إنشاء حساب')}</Button>
      </form>
      <button type="button" className="mt-4 text-sm text-primary underline" onClick={() => { setMode(mode === 'in' ? 'up' : 'in'); setMsg(null); }}>{mode === 'in' ? t('No account? Create one', 'لا تملك حسابًا؟ أنشئ واحدًا') : t('Have an account? Sign in', 'لديك حساب؟ سجّل الدخول')}</button>
    </div>
  </section>;
}

import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { Button } from '@/components/ui/button';
import { useSessionUser } from '@/hooks/use-session';
import { useAuditText } from '../shared';

export function SignInGate({ children }: { children: (user: User) => ReactNode }) {
  const { user, ready } = useSessionUser(); const t = useAuditText();
  if (!ready) return <p role="status" className="text-sm text-muted-foreground">{t('Loading…', 'جارٍ التحميل…')}</p>;
  if (!user) return <div className="rounded-lg border bg-card p-8 text-center"><h2 className="text-lg font-semibold">{t('Sign in to use the procedure library', 'سجّل الدخول لاستخدام مكتبة الإجراءات')}</h2><p className="mt-2 text-sm text-muted-foreground">{t('The library is saved per account. Demo engagements stay unsaved.', 'تُحفظ المكتبة لكل حساب. تبقى المهام التجريبية غير محفوظة.')}</p><Button asChild className="mt-4"><Link to="/auth">{t('Sign in', 'تسجيل الدخول')}</Link></Button></div>;
  return <>{children(user)}</>;
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { FieldError, Notice } from "@/components/site/Layout";
import { useT } from "@/lib/i18n";
import { fieldErrors, loginSchema } from "@/lib/validation";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Client Login — CFO Insight" },
      { name: "description", content: "Client portal sign-in (preview — authentication not yet enabled)." },
      { property: "og:title", content: "Client Login — CFO Insight" },
      { property: "og:description", content: "Client portal sign-in preview." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Login,
});

const c = {
  en: { title: "Client sign in", note: "Sign-in is not active yet. No account system or secure storage exists in this preview.", email: "Email", password: "Password", submit: "Sign in", off: "Authentication isn't enabled yet — nothing was checked or stored.", preview: "Preview the dashboard layout" },
  ar: { title: "دخول العملاء", note: "تسجيل الدخول غير مفعّل بعد. لا يوجد نظام حسابات أو تخزين آمن في هذه المعاينة.", email: "البريد الإلكتروني", password: "كلمة المرور", submit: "تسجيل الدخول", off: "المصادقة غير مفعّلة بعد — لم يتم التحقق من أي شيء أو تخزينه.", preview: "معاينة تصميم لوحة التحكم" },
};

function Login() {
  const t = useT(c);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [tried, setTried] = useState(false);
  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const r = loginSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    setErrors(r.success ? {} : fieldErrors(r.error));
    setTried(r.success);
  }
  return (
    <section className="container-page grid min-h-[70vh] place-items-center py-16">
      <div className="w-full max-w-md rounded-2xl border bg-card p-8 shadow-soft">
        <h1 className="text-3xl font-semibold">{t.title}</h1>
        <div className="mt-4"><Notice>{t.note}</Notice></div>
        <form noValidate onSubmit={onSubmit} className="mt-6 space-y-4">
          <div><label htmlFor="email" className="mb-1.5 block text-sm font-medium">{t.email}</label><input id="email" name="email" type="email" autoComplete="email" className="field" aria-invalid={!!errors['email']} aria-describedby="email-e" /><FieldError id="email-e" msg={errors['email']} /></div>
          <div><label htmlFor="password" className="mb-1.5 block text-sm font-medium">{t.password}</label><input id="password" name="password" type="password" autoComplete="current-password" className="field" aria-invalid={!!errors['password']} aria-describedby="password-e" /><FieldError id="password-e" msg={errors['password']} /></div>
          <button className="btn btn-navy w-full">{t.submit}</button>
          {tried && <p role="status" className="text-sm text-muted-foreground">{t.off}</p>}
        </form>
        <Link to="/account" className="mt-6 block text-center text-sm text-primary underline-offset-4 hover:underline">{t.preview}</Link>
      </div>
    </section>
  );
}

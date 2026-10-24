import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { FieldError, Notice, PageHero } from "@/components/site/Layout";
import { useT } from "@/lib/i18n";
import { contactSchema, fieldErrors } from "@/lib/validation";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — CFO Insight" },
      { name: "description", content: "Get in touch with CFO Insight about CFO advisory support." },
      { property: "og:title", content: "Contact CFO Insight" },
      { property: "og:description", content: "Start a conversation about your finance needs." },
    ],
  }),
  component: Contact,
});

const c = {
  en: { eyebrow: "Contact", title: "Let's talk about your business", note: "Preview only: messages are validated but not sent or stored.", name: "Full name", email: "Email", company: "Company (optional)", message: "Message", send: "Send message", sending: "Sending…", ok: "Thank you — in the live site your message would now be sent. (Preview: nothing was transmitted.)", err: "Please correct the highlighted fields.", details: "Contact details", ph: ["[Email — to be provided]", "[Phone — to be provided]", "[Office location — to be provided]"] },
  ar: { eyebrow: "تواصل معنا", title: "لنتحدث عن عملك", note: "معاينة فقط: يتم التحقق من الرسائل لكنها لا تُرسل ولا تُخزَّن.", name: "الاسم الكامل", email: "البريد الإلكتروني", company: "الشركة (اختياري)", message: "الرسالة", send: "إرسال", sending: "جارٍ الإرسال…", ok: "شكراً — في الموقع الفعلي سيتم إرسال رسالتك. (معاينة: لم يتم إرسال أي شيء.)", err: "يرجى تصحيح الحقول المحددة.", details: "بيانات التواصل", ph: ["[البريد الإلكتروني — سيتم توفيره]", "[الهاتف — سيتم توفيره]", "[الموقع — سيتم توفيره]"] },
};

function Contact() {
  const t = useT(c);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const r = contactSchema.safeParse(data);
    if (!r.success) { setErrors(fieldErrors(r.error)); setState("error"); return; }
    setErrors({}); setState("loading");
    setTimeout(() => setState("done"), 700);
  }

  const f = (k: "name" | "email" | "company" | "message", label: string, area = false) => (
    <div>
      <label htmlFor={k} className="mb-1.5 block text-sm font-medium">{label}</label>
      {area ? (
        <textarea id={k} name={k} rows={5} className="field" aria-invalid={!!errors[k]} aria-describedby={`${k}-e`} />
      ) : (
        <input id={k} name={k} type={k === "email" ? "email" : "text"} className="field" aria-invalid={!!errors[k]} aria-describedby={`${k}-e`} />
      )}
      <FieldError id={`${k}-e`} msg={errors[k]} />
    </div>
  );

  return (
    <>
      <PageHero eyebrow={t.eyebrow} title={t.title} />
      <section className="container-page grid gap-12 py-16 md:grid-cols-[2fr_1fr]">
        <div>
          <Notice>{t.note}</Notice>
          {state === "done" ? (
            <div role="status" className="mt-6 rounded-xl border border-success/40 bg-card p-8 text-success">{t.ok}</div>
          ) : (
            <form noValidate onSubmit={onSubmit} className="mt-6 space-y-5">
              {state === "error" && <p role="alert" className="text-sm text-destructive">{t.err}</p>}
              <div className="grid gap-5 sm:grid-cols-2">{f("name", t.name)}{f("email", t.email)}</div>
              {f("company", t.company)}
              {f("message", t.message, true)}
              <button className="btn btn-navy" disabled={state === "loading"}>{state === "loading" ? t.sending : t.send}</button>
            </form>
          )}
        </div>
        <aside className="rounded-xl border bg-card p-6">
          <h2 className="text-2xl font-semibold">{t.details}</h2>
          <ul className="mt-4 space-y-2 text-muted-foreground">{t.ph.map((p) => <li key={p}>{p}</li>)}</ul>
        </aside>
      </section>
    </>
  );
}

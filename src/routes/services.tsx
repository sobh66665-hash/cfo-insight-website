import { createFileRoute } from "@tanstack/react-router";
import { CtaBand, Notice, PageHero } from "@/components/site/Layout";
import { useLang, useT } from "@/lib/i18n";
import { services } from "@/lib/services";
import { BusinessXrayTeaser } from "@/components/site/BusinessXrayTeaser";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Services — CFO Insight" },
      { name: "description", content: "Fractional CFO, FP&A, budgeting, cash-flow, reporting, bookkeeping oversight and internal controls advisory." },
      { property: "og:title", content: "Services — CFO Insight" },
      { property: "og:description", content: "Finance support scaled to your stage of growth." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Services,
});

const c = {
  en: {
    eyebrow: "Services",
    title: "Practical finance leadership, where you need it",
    body: "Engagements are scoped to your business. The descriptions below are general and will be tailored after an initial conversation.",
    note: "Draft copy: service descriptions are general and editable. Scope, deliverables and fees are agreed per engagement.",
  },
  ar: {
    eyebrow: "الخدمات",
    title: "قيادة مالية عملية حيث تحتاجها",
    body: "يتم تحديد نطاق كل تعاون حسب طبيعة عملك. الأوصاف أدناه عامة وتُخصَّص بعد محادثة أولية.",
    note: "نص مبدئي: أوصاف الخدمات عامة وقابلة للتعديل. يتم الاتفاق على النطاق والمخرجات والأتعاب لكل تعاون.",
  },
};

function Services() {
  const t = useT(c);
  const { lang } = useLang();
  return (
    <>
      <PageHero eyebrow={t.eyebrow} title={t.title} body={t.body} />
      <BusinessXrayTeaser />
      <section className="container-page py-16">
        <Notice>{t.note}</Notice>
        <div className="mt-10 divide-y border-y">
          {services.map((s, i) => (
            <article key={s.en.title} className="grid gap-4 py-8 md:grid-cols-[4rem_1fr_2fr]">
              <span className="font-display text-3xl text-gold">{String(i + 1).padStart(2, "0")}</span>
              <h2 className="flex items-start gap-3 text-2xl font-semibold">
                <s.icon className="mt-1 h-5 w-5 shrink-0 text-primary" aria-hidden />
                {s[lang].title}
              </h2>
              <p className="text-muted-foreground">{s[lang].body}</p>
            </article>
          ))}
        </div>
      </section>
      <CtaBand />
    </>
  );
}

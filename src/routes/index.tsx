import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import hero from "@/assets/hero.jpg";
import { CtaBand } from "@/components/site/Layout";
import { useLang, useT } from "@/lib/i18n";
import { services } from "@/lib/services";
import { BusinessXrayTeaser } from "@/components/site/BusinessXrayTeaser";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CFO Insight — Clear Financial Leadership for Growing Businesses" },
      { name: "description", content: "Fractional CFO advisory, planning, cash-flow and reporting support for founders, SMEs and Gulf-region businesses." },
      { property: "og:title", content: "CFO Insight — CFO Advisory" },
      { property: "og:description", content: "Senior financial guidance for founders, SMEs and growing businesses." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const c = {
  en: {
    eyebrow: "CFO Advisory",
    title: "Financial clarity for the decisions that shape your business.",
    body: "CFO Insight provides senior-level financial guidance to entrepreneurs, SMEs and growing companies — without the cost of a full-time CFO.",
    cta: "Start a client brief",
    cta2: "Explore services",
    whoEyebrow: "Who we help",
    whoTitle: "Built for businesses at a turning point",
    who: [
      ["Founders & startups", "Preparing for growth, fundraising or your first proper finance function."],
      ["SMEs", "Established businesses wanting sharper reporting and tighter cash control."],
      ["Gulf-region companies", "Businesses entering or operating in GCC markets."],
    ],
    svcEyebrow: "Services",
    svcTitle: "Finance support, scaled to your stage",
    all: "View all services",
    procEyebrow: "How we work",
    procTitle: "A clear, structured engagement",
    steps: [
      ["Brief", "You share context about your business and goals."],
      ["Diagnose", "We review your numbers, processes and priorities."],
      ["Plan", "We agree a scope, cadence and practical deliverables."],
      ["Partner", "Ongoing support, reporting and decision guidance."],
    ],
  },
  ar: {
    eyebrow: "استشارات المدير المالي",
    title: "وضوح مالي للقرارات التي تشكّل أعمالك.",
    body: "تقدم CFO Insight إرشاداً مالياً على مستوى الإدارة العليا لرواد الأعمال والشركات الصغيرة والمتوسطة والشركات النامية — دون تكلفة مدير مالي متفرغ.",
    cta: "ابدأ ملخص العميل",
    cta2: "استكشف الخدمات",
    whoEyebrow: "من نخدم",
    whoTitle: "مصممة للشركات في مراحل التحول",
    who: [
      ["المؤسسون والشركات الناشئة", "الاستعداد للنمو أو جمع التمويل أو بناء أول وظيفة مالية متكاملة."],
      ["الشركات الصغيرة والمتوسطة", "شركات قائمة تريد تقارير أدق وتحكماً أفضل في النقد."],
      ["شركات منطقة الخليج", "شركات تدخل أسواق الخليج أو تعمل فيها."],
    ],
    svcEyebrow: "الخدمات",
    svcTitle: "دعم مالي يتناسب مع مرحلتك",
    all: "عرض جميع الخدمات",
    procEyebrow: "طريقة عملنا",
    procTitle: "تعاون واضح ومنظم",
    steps: [
      ["الملخص", "تشاركنا معلومات عن عملك وأهدافك."],
      ["التشخيص", "نراجع أرقامك وإجراءاتك وأولوياتك."],
      ["الخطة", "نتفق على النطاق والإيقاع والمخرجات العملية."],
      ["الشراكة", "دعم مستمر وتقارير وإرشاد في القرارات."],
    ],
  },
};

function Home() {
  const t = useT(c);
  const { lang } = useLang();
  return (
    <>
      <section className="relative overflow-hidden bg-navy text-navy-foreground">
        <img src={hero} alt="" width={1600} height={1008} className="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-navy-gradient opacity-70" aria-hidden />
        <div className="container-page relative py-24 md:py-36">
          <p className="eyebrow">{t.eyebrow}</p>
          <h1 className="mt-5 max-w-3xl text-5xl font-semibold leading-[1.05] md:text-7xl">{t.title}</h1>
          <p className="mt-6 max-w-xl text-lg text-navy-muted">{t.body}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link to="/client-brief" className="btn btn-gold">{t.cta} <ArrowRight className="h-4 w-4 rtl:rotate-180" /></Link>
            <Link to="/services" className="btn btn-ghost-light">{t.cta2}</Link>
          </div>
        </div>
      </section>

      <BusinessXrayTeaser />

      <section className="container-page py-20">
        <p className="eyebrow">{t.whoEyebrow}</p>
        <h2 className="mt-3 text-4xl font-semibold">{t.whoTitle}</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {t.who.map(([h, b]) => (
            <div key={h} className="border-t-2 border-gold pt-5">
              <h3 className="text-2xl font-semibold">{h}</h3>
              <p className="mt-2 text-muted-foreground">{b}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-secondary py-20">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">{t.svcEyebrow}</p>
              <h2 className="mt-3 text-4xl font-semibold">{t.svcTitle}</h2>
            </div>
            <Link to="/services" className="text-sm font-medium text-primary underline-offset-4 hover:underline">{t.all}</Link>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.slice(0, 6).map((s) => (
              <article key={s.en.title} className="rounded-xl border bg-card p-6 shadow-soft">
                <s.icon className="h-6 w-6 text-gold" aria-hidden />
                <h3 className="mt-4 text-xl font-semibold">{s[lang].title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s[lang].body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-20">
        <p className="eyebrow">{t.procEyebrow}</p>
        <h2 className="mt-3 text-4xl font-semibold">{t.procTitle}</h2>
        <ol className="mt-10 grid gap-6 md:grid-cols-4">
          {t.steps.map(([h, b], i) => (
            <li key={h} className="rounded-xl border bg-card p-6">
              <span className="font-display text-4xl text-gold">0{i + 1}</span>
              <h3 className="mt-3 text-xl font-semibold">{h}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{b}</p>
            </li>
          ))}
        </ol>
      </section>
      <CtaBand />
    </>
  );
}

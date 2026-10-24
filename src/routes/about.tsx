import { createFileRoute } from "@tanstack/react-router";
import { UserRound } from "lucide-react";
import { CtaBand, Notice, PageHero } from "@/components/site/Layout";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — CFO Insight" },
      { name: "description", content: "An independent CFO advisory practice focused on clarity, discipline and trusted partnership." },
      { property: "og:title", content: "About CFO Insight" },
      { property: "og:description", content: "Our approach to independent financial advisory." },
    ],
  }),
  component: About,
});

const c = {
  en: {
    eyebrow: "About",
    title: "An independent partner for your finance function",
    body: "We help business owners understand their numbers and act on them with confidence.",
    valuesTitle: "What we stand for",
    values: [
      ["Clarity", "Plain-language explanations and reporting you can act on."],
      ["Discretion", "Your financial information is handled with care and confidentiality."],
      ["Proportionality", "Advice and processes sized to your business, not a template."],
    ],
    profileTitle: "Founder profile",
    profileNote: "Placeholder — the founder's name, biography, qualifications and experience will be added once supplied and verified. No credentials are stated here.",
    name: "[Founder name]",
    role: "[Role / title]",
    bio: "[Short professional biography — to be provided by CFO Insight.]",
  },
  ar: {
    eyebrow: "من نحن",
    title: "شريك مستقل لوظيفتك المالية",
    body: "نساعد أصحاب الأعمال على فهم أرقامهم والتصرف بناءً عليها بثقة.",
    valuesTitle: "قيمنا",
    values: [
      ["الوضوح", "شروحات بلغة بسيطة وتقارير قابلة للتنفيذ."],
      ["السرية", "نتعامل مع معلوماتك المالية بعناية وسرية."],
      ["التناسب", "نصائح وإجراءات بحجم عملك، وليست قالباً جاهزاً."],
    ],
    profileTitle: "ملف المؤسس",
    profileNote: "عنصر نائب — ستتم إضافة اسم المؤسس وسيرته ومؤهلاته وخبراته بعد تزويدنا بها والتحقق منها. لا توجد مؤهلات مذكورة هنا.",
    name: "[اسم المؤسس]",
    role: "[المنصب]",
    bio: "[نبذة مهنية قصيرة — تقدمها CFO Insight.]",
  },
};

function About() {
  const t = useT(c);
  return (
    <>
      <PageHero eyebrow={t.eyebrow} title={t.title} body={t.body} />
      <section className="container-page py-16">
        <h2 className="text-3xl font-semibold">{t.valuesTitle}</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {t.values.map(([h, b]) => (
            <div key={h} className="rounded-xl border bg-card p-6">
              <h3 className="text-2xl font-semibold text-primary">{h}</h3>
              <p className="mt-2 text-muted-foreground">{b}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="container-page pb-8">
        <h2 className="text-3xl font-semibold">{t.profileTitle}</h2>
        <div className="mt-6"><Notice>{t.profileNote}</Notice></div>
        <div className="mt-6 flex flex-col gap-6 rounded-xl border border-dashed bg-card p-8 sm:flex-row">
          <div className="grid h-28 w-28 shrink-0 place-items-center rounded-full bg-muted" aria-hidden>
            <UserRound className="h-12 w-12 text-muted-foreground" />
          </div>
          <div>
            <p className="text-2xl font-semibold">{t.name}</p>
            <p className="text-sm text-gold">{t.role}</p>
            <p className="mt-3 text-muted-foreground">{t.bio}</p>
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}

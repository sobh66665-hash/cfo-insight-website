import { Notice, PageHero } from "./Layout";
import { useLang } from "@/lib/i18n";

type Section = [string, string];
export function LegalPage({ en, ar }: { en: { title: string; sections: Section[] }; ar: { title: string; sections: Section[] } }) {
  const { lang } = useLang();
  const d = lang === "ar" ? ar : en;
  const note = lang === "ar"
    ? "مسودة قالب — تتطلب مراجعة قانونية قبل الاستخدام. ليست نصيحة قانونية."
    : "Draft template — requires legal review before use. Not legal advice.";
  return (
    <>
      <PageHero eyebrow={lang === "ar" ? "قانوني" : "Legal"} title={d.title} />
      <section className="container-page max-w-3xl py-14">
        <Notice>{note}</Notice>
        <div className="mt-8 space-y-8">
          {d.sections.map(([h, b]) => (
            <div key={h}><h2 className="text-2xl font-semibold">{h}</h2><p className="mt-2 text-muted-foreground">{b}</p></div>
          ))}
        </div>
      </section>
    </>
  );
}

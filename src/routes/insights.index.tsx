import { createFileRoute, Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Notice, PageHero } from "@/components/site/Layout";
import { useLang, useT } from "@/lib/i18n";
import { articles, categories, type Article } from "@/lib/articles";

export const Route = createFileRoute("/insights/")({
  head: () => ({
    meta: [
      { title: "Insights & Resources — CFO Insight" },
      { name: "description", content: "Sample articles and resources on cash flow, planning, reporting and doing business in the Gulf." },
      { property: "og:title", content: "Insights — CFO Insight" },
      { property: "og:description", content: "Resources on cash flow, planning and reporting." },
    ],
  }),
  component: Insights,
});

const c = {
  en: {
    eyebrow: "Insights",
    title: "Resources for clearer financial thinking",
    note: "Sample / demo articles for layout review. They are not published expert advice.",
    search: "Search articles",
    empty: "No articles match your search.",
    reset: "Clear filters",
    read: "min read",
    sample: "Sample",
  },
  ar: {
    eyebrow: "رؤى ومقالات",
    title: "موارد لتفكير مالي أوضح",
    note: "مقالات نموذجية/تجريبية لمراجعة التصميم. ليست نصائح خبراء منشورة.",
    search: "ابحث في المقالات",
    empty: "لا توجد مقالات مطابقة لبحثك.",
    reset: "مسح عوامل التصفية",
    read: "دقائق قراءة",
    sample: "نموذج",
  },
};

function Insights() {
  const t = useT(c);
  const { lang } = useLang();
  const cats = categories[lang];
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<"all" | Article["category"]>("all");

  const list = useMemo(
    () =>
      articles.filter((a) => {
        const text = (a[lang].title + " " + a[lang].excerpt).toLowerCase();
        return (cat === "all" || a.category === cat) && text.includes(q.trim().toLowerCase());
      }),
    [q, cat, lang],
  );

  return (
    <>
      <PageHero eyebrow={t.eyebrow} title={t.title} />
      <section className="container-page py-14">
        <Notice>{t.note}</Notice>
        <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div role="group" aria-label="Categories" className="flex flex-wrap gap-2">
            {(Object.keys(cats) as (keyof typeof cats)[]).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={cat === k}
                onClick={() => setCat(k)}
                className={`rounded-full border px-4 py-1.5 text-sm ${cat === k ? "border-primary bg-primary text-primary-foreground" : "hover:bg-secondary"}`}
              >
                {cats[k]}
              </button>
            ))}
          </div>
          <label className="relative block md:w-72">
            <span className="sr-only">{t.search}</span>
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.search} className="field ps-9" type="search" />
          </label>
        </div>

        {list.length === 0 ? (
          <div className="mt-12 rounded-xl border border-dashed p-12 text-center">
            <p className="text-muted-foreground">{t.empty}</p>
            <button type="button" className="btn btn-outline mt-4" onClick={() => { setQ(""); setCat("all"); }}>{t.reset}</button>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {list.map((a) => (
              <Link key={a.slug} to="/insights/$slug" params={{ slug: a.slug }} className="group rounded-xl border bg-card p-7 shadow-soft transition hover:border-gold">
                <div className="flex items-center gap-3 text-xs">
                  <span className="rounded bg-accent px-2 py-0.5 font-medium text-accent-foreground">{t.sample}</span>
                  <span className="text-muted-foreground">{cats[a.category]} · {a.minutes} {t.read}</span>
                </div>
                <h2 className="mt-4 text-2xl font-semibold group-hover:text-primary">{a[lang].title}</h2>
                <p className="mt-2 text-muted-foreground">{a[lang].excerpt}</p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { CtaBand, Notice } from "@/components/site/Layout";
import { useLang, useT } from "@/lib/i18n";
import { articles, categories } from "@/lib/articles";

export const Route = createFileRoute("/insights/$slug")({
  loader: ({ params }) => {
    const article = articles.find((a) => a.slug === params.slug);
    if (!article) throw notFound();
    return { article };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.article.en.title} — CFO Insight` },
          { name: "description", content: loaderData.article.en.excerpt },
          { property: "og:title", content: loaderData.article.en.title },
          { property: "og:description", content: loaderData.article.en.excerpt },
          { property: "og:type", content: "article" },
        ]
      : [{ title: "Unavailable — CFO Insight" }, { name: "description", content: "This CFO Insight article is unavailable." }, { property: "og:title", content: "Unavailable — CFO Insight" }, { property: "og:description", content: "This CFO Insight article is unavailable." }, { name: "robots", content: "noindex" }],
  }),
  notFoundComponent: () => (
    <div className="container-page py-24 text-center">
      <h1 className="text-3xl font-semibold">Article not found</h1>
      <Link to="/insights" className="btn btn-navy mt-6">Back to Insights</Link>
    </div>
  ),
  component: ArticlePage,
});

const c = {
  en: { back: "All insights", note: "Sample article — illustrative content for layout review, not published expert advice.", read: "min read" },
  ar: { back: "كل المقالات", note: "مقال نموذجي — محتوى توضيحي لمراجعة التصميم وليس نصيحة خبراء منشورة.", read: "دقائق قراءة" },
};

function ArticlePage() {
  const { article } = Route.useLoaderData();
  const { lang } = useLang();
  const t = useT(c);
  const a = article[lang];
  return (
    <>
      <article className="container-page max-w-3xl py-14">
        <Link to="/insights" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" /> {t.back}
        </Link>
        <p className="eyebrow mt-8">{categories[lang][article.category]} · {article.minutes} {t.read}</p>
        <h1 className="mt-3 text-4xl font-semibold leading-tight md:text-5xl">{a.title}</h1>
        <p className="mt-4 text-xl text-muted-foreground">{a.excerpt}</p>
        <div className="mt-8"><Notice>{t.note}</Notice></div>
        <div className="mt-8 space-y-5 text-lg leading-relaxed">
          {a.body.map((p) => <p key={p}>{p}</p>)}
        </div>
      </article>
      <CtaBand />
    </>
  );
}

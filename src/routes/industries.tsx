import { createFileRoute } from "@tanstack/react-router";
import { Building2, Globe2, Rocket, UserCheck } from "lucide-react";
import { CtaBand, PageHero } from "@/components/site/Layout";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/industries")({
  head: () => ({
    meta: [
      { title: "Who We Help — CFO Insight" },
      { name: "description", content: "CFO advisory for startups, SMEs, founder-led businesses and companies operating in the Gulf region." },
      { property: "og:title", content: "Who We Help — CFO Insight" },
      { property: "og:description", content: "Startups, SMEs, founder-led and Gulf-region businesses." },
    ],
  }),
  component: Industries,
});

const icons = [Rocket, Building2, UserCheck, Globe2];
const c = {
  en: {
    eyebrow: "Who we help",
    title: "Finance support for ambitious, growing businesses",
    groups: [
      ["Startups", "From first financial model to investor-ready reporting.", ["Fundraising preparation", "Runway and burn tracking", "Early finance processes"]],
      ["SMEs", "Stronger reporting and control for established operations.", ["Monthly management packs", "Margin and cost visibility", "Budget discipline"]],
      ["Founder-led businesses", "A trusted finance partner for owners who wear many hats.", ["Decision support", "Cash-flow planning", "Delegating finance with confidence"]],
      ["Gulf-region companies", "Businesses entering or operating in GCC markets.", ["Market-entry financial planning", "Multi-entity reporting structure", "Coordination with local tax advisers"]],
    ],
  },
  ar: {
    eyebrow: "من نخدم",
    title: "دعم مالي للشركات الطموحة والنامية",
    groups: [
      ["الشركات الناشئة", "من أول نموذج مالي إلى تقارير جاهزة للمستثمرين.", ["الاستعداد لجمع التمويل", "متابعة المدة التشغيلية والإنفاق", "إجراءات مالية مبكرة"]],
      ["الشركات الصغيرة والمتوسطة", "تقارير ورقابة أقوى للعمليات القائمة.", ["تقارير إدارية شهرية", "وضوح الهوامش والتكاليف", "الانضباط في الموازنة"]],
      ["الشركات التي يقودها المؤسسون", "شريك مالي موثوق للمالكين متعددي المهام.", ["دعم القرار", "تخطيط التدفقات النقدية", "تفويض المهام المالية بثقة"]],
      ["شركات منطقة الخليج", "شركات تدخل أسواق الخليج أو تعمل فيها.", ["التخطيط المالي لدخول السوق", "هيكلة تقارير الكيانات المتعددة", "التنسيق مع المستشارين الضريبيين المحليين"]],
    ],
  },
};

function Industries() {
  const t = useT(c);
  return (
    <>
      <PageHero eyebrow={t.eyebrow} title={t.title} />
      <section className="container-page grid gap-6 py-16 md:grid-cols-2">
        {t.groups.map(([h, b, items], i) => {
          const Icon = icons[i] ?? Building2;
          return (
            <article key={h as string} className="rounded-xl border bg-card p-8 shadow-soft">
              <Icon className="h-7 w-7 text-gold" aria-hidden />
              <h2 className="mt-4 text-3xl font-semibold">{h as string}</h2>
              <p className="mt-2 text-muted-foreground">{b as string}</p>
              <ul className="mt-5 space-y-2 text-sm">
                {(items as string[]).map((x) => (
                  <li key={x} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />{x}</li>
                ))}
              </ul>
            </article>
          );
        })}
      </section>
      <CtaBand />
    </>
  );
}

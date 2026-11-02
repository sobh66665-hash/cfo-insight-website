import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Wallet, ShieldCheck, Workflow, BarChart3, Compass, Users, Check } from "lucide-react";
import hero from "@/assets/hero.jpg";
import { Notice } from "@/components/site/Layout";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { businessXray } from "@/lib/business-xray";
import { useLang, useT } from "@/lib/i18n";
import { BusinessXrayHelper } from "@/components/site/BusinessXrayHelper";

export const Route = createFileRoute("/business-xray")({
  head: () => ({
    meta: [
      { title: "Business X-Ray 360° — CFO Insight | تشخيص الأعمال" },
      { name: "description", content: "Human-led, evidence-based business diagnostics for founders and SMEs: finance, operations, risk, governance and an improvement roadmap. تشخيص أعمال بمراجعة بشرية مهنية." },
      { property: "og:title", content: "Business X-Ray 360° — CFO Insight" },
      { property: "og:description", content: "A connected business diagnostic with evidence-linked findings, professional human review and a practical action roadmap. تشخيص مترابط للأعمال وخارطة عمل عملية." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/business-xray" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/business-xray" }],
  }),
  component: BusinessXrayPage,
});

const areaIcons = [Wallet, ShieldCheck, Workflow, BarChart3, Compass, Users];

function EnquiryActions() {
  const t = useT(businessXray);
  return (
    <div className="flex flex-wrap gap-3">
      <Button asChild size="lg" className="h-auto whitespace-normal bg-gold py-3 text-navy hover:bg-gold-soft">
        <Link to="/client-brief">{t.primary}<ArrowRight className="rtl:rotate-180" aria-hidden /></Link>
      </Button>
      <Button asChild size="lg" variant="outline" className="h-auto whitespace-normal py-3 text-foreground">
        <Link to="/contact">{t.secondary}</Link>
      </Button>
    </div>
  );
}

function BusinessXrayPage() {
  const t = useT(businessXray);
  const { lang } = useLang();
  return (
    <div dir={lang === "ar" ? "rtl" : "ltr"} lang={lang}>
      <section className="relative isolate overflow-hidden bg-navy text-navy-foreground">
        <img src={hero} alt="" width={1600} height={1008} className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-navy/85" aria-hidden />
        <div className="container-page py-12 md:py-16">
          <p className="text-sm font-medium text-gold">{t.eyebrow}</p>
          <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-normal sm:text-5xl md:text-6xl"><bdi>{t.name}</bdi></h1>
          <p className="mt-5 max-w-3xl text-2xl leading-snug md:text-3xl">{t.proposition}</p>
          <p className="mt-5 max-w-2xl leading-relaxed text-navy-muted">{t.intro}</p>
          <div className="mt-7"><EnquiryActions /></div>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-navy-muted">{t.preview}</p>
        </div>
      </section>

      <section className="border-b bg-secondary">
        <div className="container-page grid gap-5 py-10 md:grid-cols-[1fr_2fr]">
          <h2 className="text-3xl font-semibold tracking-normal">{t.audienceTitle}</h2>
          <p className="max-w-3xl leading-relaxed text-muted-foreground">{t.audience}</p>
        </div>
      </section>

      <section className="container-page py-14 md:py-20">
        <h2 className="text-3xl font-semibold tracking-normal md:text-4xl">{t.areasTitle}</h2>
        <p className="mt-4 max-w-2xl text-muted-foreground">{t.areasIntro}</p>
        <div className="mt-9 grid gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
          {t.areas.map((area, index) => {
            const Icon = areaIcons[index];
            return <article key={area.title} className="border-t-2 border-gold pt-5">
              {Icon && <Icon className="h-6 w-6 text-primary" aria-hidden />}
              <h3 className="mt-4 text-xl font-semibold tracking-normal">{area.title}</h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">{area.question}</p>
            </article>;
          })}
        </div>
      </section>

      <section className="bg-secondary">
        <div className="container-page grid gap-8 py-14 md:grid-cols-[1fr_1.5fr] md:py-16">
          <h2 className="max-w-md text-3xl font-semibold tracking-normal md:text-4xl">{t.includesTitle}</h2>
          <ul className="space-y-5">
            {t.includes.map(item => <li key={item} className="flex gap-3 leading-relaxed"><Check className="mt-1 h-5 w-5 shrink-0 text-primary" aria-hidden /><span>{item}</span></li>)}
          </ul>
        </div>
      </section>

      <section className="container-page py-14 md:py-20">
        <h2 className="text-3xl font-semibold tracking-normal md:text-4xl">{t.deliverablesTitle}</h2>
        <dl className="mt-8 divide-y border-y">
          {t.deliverables.map(([title, body], i) => <div key={title} className="grid gap-3 py-6 md:grid-cols-[3rem_1fr_1.4fr]">
            <span className="text-sm font-medium text-primary" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
            <dt className="text-lg font-semibold">{title}</dt>
            <dd className="leading-relaxed text-muted-foreground">{body}</dd>
          </div>)}
        </dl>
      </section>

      <section className="border-t bg-secondary" aria-labelledby="roadmap-example-title">
        <div className="container-page py-14 md:py-16">
          <h2 id="roadmap-example-title" className="text-3xl font-semibold tracking-normal md:text-4xl">{t.roadmapExampleTitle}</h2>
          <div className="mt-5"><Notice>{t.roadmapExampleNotice}</Notice></div>
          <ol className="mt-8 divide-y border-y">
            {t.roadmapExample.map(step => <li key={step.period} className="grid gap-5 py-7 md:grid-cols-[12rem_1fr]">
              <div>
                <p className="text-sm font-medium text-primary">{step.period}</p>
                <h3 className="mt-2 text-xl font-semibold">{step.title}</h3>
              </div>
              <dl className="grid gap-5 lg:grid-cols-2">
                <div className="lg:col-span-2">
                  <dt className="font-semibold">{t.roadmapActionLabel}</dt>
                  <dd className="mt-2 leading-relaxed text-muted-foreground">{step.action}</dd>
                </div>
                <div>
                  <dt className="font-semibold">{t.roadmapOwnerLabel}</dt>
                  <dd className="mt-2 leading-relaxed text-muted-foreground">{step.owner}</dd>
                </div>
                <div>
                  <dt className="font-semibold">{t.roadmapIndicatorLabel}</dt>
                  <dd className="mt-2 leading-relaxed text-muted-foreground">{step.indicator}</dd>
                </div>
              </dl>
            </li>)}
          </ol>
        </div>
      </section>

      <section className="bg-navy text-navy-foreground">
        <div className="container-page py-14 md:py-16">
          <h2 className="text-3xl font-semibold tracking-normal md:text-4xl">{t.processTitle}</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {t.stages.map(([title, body], i) => <li key={title} className="border-t border-navy-muted/40 pt-4">
              <span className="text-lg text-gold" aria-hidden>0{i + 1}</span>
              <h3 className="mt-3 text-xl font-semibold tracking-normal">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-navy-muted">{body}</p>
            </li>)}
          </ol>
        </div>
      </section>

      <section className="container-page py-14 md:py-16">
        <h2 className="text-3xl font-semibold tracking-normal">{t.boundariesTitle}</h2>
        <div className="mt-5"><Notice>{t.boundaries}</Notice></div>
        <div className="mt-14 max-w-3xl">
          <h2 className="text-3xl font-semibold tracking-normal">{t.faqTitle}</h2>
          <Accordion type="single" collapsible className="mt-5">
            {t.faqs.map(([question, answer], i) => <AccordionItem key={i} value={`faq-${i}`}>
              <AccordionTrigger className="gap-4 text-start text-base">{question}</AccordionTrigger>
              <AccordionContent className="leading-relaxed text-muted-foreground">{answer}</AccordionContent>
            </AccordionItem>)}
          </Accordion>
        </div>
      </section>

      <section className="border-t">
        <div className="container-page flex flex-wrap items-center justify-between gap-4 py-10">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-normal">{lang === "ar" ? "مؤسس مشروع ناشئ؟" : "Founding a startup?"}</h2>
            <p className="mt-2 text-muted-foreground">{lang === "ar" ? "جرّب نموذج الاستقبال الإرشادي القصير للمراحل المبكرة. نموذج أولي: لا يُرسل أو يُحفظ أي شيء." : "Try the short guided intake for early-stage founders. Prototype: nothing is sent or saved."}</p>
          </div>
          <Button asChild size="lg" variant="outline" className="h-auto whitespace-normal py-3 text-foreground">
            <Link to="/startup-xray-intake">{lang === "ar" ? "ابدأ استقبال Startup X-Ray" : "Start the Startup X-Ray intake"}<ArrowRight className="rtl:rotate-180" aria-hidden /></Link>
          </Button>
        </div>
      </section>

      <BusinessXrayHelper />

      <section className="border-t bg-secondary">
        <div className="container-page py-14">
          <h2 className="text-3xl font-semibold tracking-normal md:text-4xl">{t.ctaTitle}</h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">{t.ctaBody}</p>
          <div className="mt-6"><EnquiryActions /></div>
          <p className="mt-5 max-w-2xl text-sm text-muted-foreground">{t.preview}</p>
        </div>
      </section>
    </div>
  );
}
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { FieldError, Notice, PageHero } from "@/components/site/Layout";
import { useT } from "@/lib/i18n";
import { briefStep1, briefStep2, briefStep3, fieldErrors, revenueRanges } from "@/lib/validation";

export const Route = createFileRoute("/client-brief")({
  head: () => ({
    meta: [
      { title: "Client Brief — CFO Insight" },
      { name: "description", content: "Share a short brief about your business so CFO Insight can suggest a starting point." },
      { property: "og:title", content: "Client Brief — CFO Insight" },
      { property: "og:description", content: "Tell us about your business and financial goals." },
    ],
  }),
  component: Brief,
});

const c = {
  en: {
    eyebrow: "Client brief", title: "Tell us about your business",
    proto: "Prototype only: this brief is validated in your browser and is NOT sent or stored. Please do not enter confidential financial data.",
    steps: ["Company", "Goals", "Jurisdiction"], next: "Continue", back: "Back", submit: "Submit brief", submitting: "Submitting…",
    companyName: "Company name *", industry: "Industry *", annualRevenueRange: "Annual revenue range *", select: "Select…",
    revenue: { "pre-revenue": "Pre-revenue", "<1m": "Under USD 1m", "1-5m": "USD 1–5m", "5-20m": "USD 5–20m", "20-50m": "USD 20–50m", ">50m": "Over USD 50m" },
    primaryFinancialGoals: "Primary financial goals *", currentFinancialChallenges: "Current financial challenges (optional)",
    taxJurisdiction: "Tax jurisdiction *", taxHint: "e.g. United Arab Emirates, Saudi Arabia",
    consent: "I acknowledge the privacy notice. [Placeholder — final notice pending legal review.]",
    done: "Brief received (preview)", doneBody: "In the live site, we'd review your brief and follow up. In this preview nothing was transmitted or saved.", home: "Back to home",
  },
  ar: {
    eyebrow: "ملخص العميل", title: "أخبرنا عن عملك",
    proto: "نموذج أولي فقط: يتم التحقق من هذا الملخص في متصفحك ولا يتم إرساله أو تخزينه. يرجى عدم إدخال بيانات مالية سرية.",
    steps: ["الشركة", "الأهداف", "الولاية الضريبية"], next: "متابعة", back: "رجوع", submit: "إرسال الملخص", submitting: "جارٍ الإرسال…",
    companyName: "اسم الشركة *", industry: "القطاع *", annualRevenueRange: "نطاق الإيرادات السنوية *", select: "اختر…",
    revenue: { "pre-revenue": "قبل تحقيق إيرادات", "<1m": "أقل من مليون دولار", "1-5m": "1–5 مليون دولار", "5-20m": "5–20 مليون دولار", "20-50m": "20–50 مليون دولار", ">50m": "أكثر من 50 مليون دولار" },
    primaryFinancialGoals: "الأهداف المالية الرئيسية *", currentFinancialChallenges: "التحديات المالية الحالية (اختياري)",
    taxJurisdiction: "الولاية الضريبية *", taxHint: "مثال: الإمارات العربية المتحدة، السعودية",
    consent: "أقر بإشعار الخصوصية. [عنصر نائب — الإشعار النهائي قيد المراجعة القانونية.]",
    done: "تم استلام الملخص (معاينة)", doneBody: "في الموقع الفعلي سنراجع ملخصك ونتواصل معك. في هذه المعاينة لم يتم إرسال أو حفظ أي شيء.", home: "العودة للرئيسية",
  },
};

const schemas = [briefStep1, briefStep2, briefStep3];

function Brief() {
  const t = useT(c);
  const [step, setStep] = useState(0);
  const [data, setData] = useState<Record<string, string | boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");

  const set = (k: string, v: string | boolean) => setData((d) => ({ ...d, [k]: v }));
  const val = (k: string) => (typeof data[k] === "string" ? (data[k] as string) : "");

  function advance(e: React.FormEvent) {
    e.preventDefault();
    const schema = schemas[step];
    if (!schema) return;
    const r = schema.safeParse(data);
    if (!r.success) { setErrors(fieldErrors(r.error)); return; }
    setErrors({});
    if (step < 2) setStep(step + 1);
    else { setState("loading"); setTimeout(() => setState("done"), 800); }
  }

  const label = (k: string, text: string) => <label htmlFor={k} className="mb-1.5 block text-sm font-medium">{text}</label>;
  const aria = (k: string) => ({ "aria-invalid": !!errors[k], "aria-describedby": `${k}-e` });

  if (state === "done")
    return (
      <>
        <PageHero eyebrow={t.eyebrow} title={t.done} body={t.doneBody} />
        <div className="container-page py-12"><Link to="/" className="btn btn-navy">{t.home}</Link></div>
      </>
    );

  return (
    <>
      <PageHero eyebrow={t.eyebrow} title={t.title} />
      <section className="container-page max-w-3xl py-14">
        <Notice>{t.proto}</Notice>
        <ol className="mt-8 flex gap-2" aria-label="Progress">
          {t.steps.map((s, i) => (
            <li key={s} aria-current={i === step ? "step" : undefined} className={`flex-1 border-t-4 pt-2 text-sm ${i <= step ? "border-gold font-medium" : "border-border text-muted-foreground"}`}>
              {i + 1}. {s}
            </li>
          ))}
        </ol>
        <form noValidate onSubmit={advance} className="mt-8 space-y-5">
          {step === 0 && (
            <>
              <div>{label("companyName", t.companyName)}<input id="companyName" className="field" value={val("companyName")} onChange={(e) => set("companyName", e.target.value)} {...aria("companyName")} /><FieldError id="companyName-e" msg={errors['companyName']} /></div>
              <div>{label("industry", t.industry)}<input id="industry" className="field" value={val("industry")} onChange={(e) => set("industry", e.target.value)} {...aria("industry")} /><FieldError id="industry-e" msg={errors['industry']} /></div>
              <div>{label("annualRevenueRange", t.annualRevenueRange)}
                <select id="annualRevenueRange" className="field" value={val("annualRevenueRange")} onChange={(e) => set("annualRevenueRange", e.target.value)} {...aria("annualRevenueRange")}>
                  <option value="">{t.select}</option>
                  {revenueRanges.map((r) => <option key={r} value={r}>{t.revenue[r]}</option>)}
                </select><FieldError id="annualRevenueRange-e" msg={errors['annualRevenueRange']} /></div>
            </>
          )}
          {step === 1 && (
            <>
              <div>{label("primaryFinancialGoals", t.primaryFinancialGoals)}<textarea id="primaryFinancialGoals" rows={4} className="field" value={val("primaryFinancialGoals")} onChange={(e) => set("primaryFinancialGoals", e.target.value)} {...aria("primaryFinancialGoals")} /><FieldError id="primaryFinancialGoals-e" msg={errors['primaryFinancialGoals']} /></div>
              <div>{label("currentFinancialChallenges", t.currentFinancialChallenges)}<textarea id="currentFinancialChallenges" rows={4} className="field" value={val("currentFinancialChallenges")} onChange={(e) => set("currentFinancialChallenges", e.target.value)} {...aria("currentFinancialChallenges")} /><FieldError id="currentFinancialChallenges-e" msg={errors['currentFinancialChallenges']} /></div>
            </>
          )}
          {step === 2 && (
            <>
              <div>{label("taxJurisdiction", t.taxJurisdiction)}<input id="taxJurisdiction" placeholder={t.taxHint} className="field" value={val("taxJurisdiction")} onChange={(e) => set("taxJurisdiction", e.target.value)} {...aria("taxJurisdiction")} /><FieldError id="taxJurisdiction-e" msg={errors['taxJurisdiction']} /></div>
              <div>
                <label className="flex items-start gap-3 text-sm">
                  <input type="checkbox" className="mt-1 h-4 w-4" checked={data['consent'] === true} onChange={(e) => set("consent", e.target.checked)} {...aria("consent")} />
                  <span>{t.consent}</span>
                </label>
                <FieldError id="consent-e" msg={errors['consent']} />
              </div>
            </>
          )}
          <div className="flex justify-between gap-3 pt-2">
            {step > 0 ? <button type="button" className="btn btn-outline" onClick={() => { setErrors({}); setStep(step - 1); }}>{t.back}</button> : <span />}
            <button className="btn btn-navy" disabled={state === "loading"}>
              {step < 2 ? t.next : state === "loading" ? t.submitting : t.submit}
            </button>
          </div>
        </form>
      </section>
    </>
  );
}

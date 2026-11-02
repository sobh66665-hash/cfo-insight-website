import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState, type DragEvent } from "react";
import { ArrowLeft, ArrowRight, Camera, FileUp, Trash2, CheckCircle2, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/site/Layout";
import { useLang } from "@/lib/i18n";
import {
  UNKNOWN, acceptedExtensions, currencies, docExamples, isAcceptedFile, stageOptions, stepsFor, validateStep,
  type Answers, type Bi, type Field, type Stage,
} from "@/lib/startup-intake";

export const Route = createFileRoute("/startup-xray-intake")({
  head: () => ({
    meta: [
      { title: "Startup X-Ray intake (prototype) — CFO Insight" },
      { name: "description", content: "A short guided intake for founders at idea, setup or early-revenue stage. Prototype only: nothing is sent or saved." },
      { property: "og:title", content: "Startup X-Ray intake — CFO Insight" },
      { property: "og:description", content: "Guided founder intake prototype in English and Arabic. No data is submitted or stored." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: IntakePage,
});

const ui = {
  en: {
    back: "Back to Business X-Ray 360°", eyebrow: "Startup X-Ray · intake prototype", title: "Tell us where your startup is",
    intro: "A few short questions, one step at a time. Rough answers are fine.",
    proto: "Prototype only — nothing you type here is sent or saved. Reloading or leaving this page clears it.",
    stageTitle: "Which stage are you at?", required: "Required", optional: "Optional",
    unknown: "I don't know / not available yet", currency: "Currency for amounts", currencyHelp: "We don't convert currencies.",
    amountPh: "e.g. 25000", errRequired: "Please answer, or choose \u201cI don't know\u201d where offered.", errNumber: "Enter a number of zero or more.",
    errStage: "Please choose a stage.", cont: "Continue", prev: "Back", step: (a: number, b: number) => `Step ${a} of ${b}`,
    save: "Save and return later", saveNote: "Not available in this prototype — nothing is saved.",
    docsTitle: "Documents (optional)", docsIntro: "Examples for your stage:",
    fileNotice: "Prototype only — files stay in this browser demo and are not sent or stored. Do not select real confidential documents.",
    accepted: "Accepted: PDF, XLS/XLSX, CSV, JPG/PNG", browse: "Browse files", camera: "Take a photo", drop: "Or drag and drop files here",
    noDocs: "I don't have documents", noDocsOn: "Noted: no documents for now.", remove: "Remove", rejected: "Skipped (type not accepted):",
    reviewTitle: "Review your answers", edit: "Edit", files: "Selected files", none: "None", noAnswer: "—",
    finish: "Finish (prototype)", doneTitle: "Prototype complete",
    done: "No data was submitted or saved, and no professional assessment has been performed. Your answers and file selections disappear when you leave or reload this page.",
    restart: "Start again", stage: "Stage",
  },
  ar: {
    back: "العودة إلى تشخيص الأعمال 360°", eyebrow: "Startup X-Ray · نموذج أولي للاستقبال", title: "أخبرنا أين وصل مشروعك",
    intro: "أسئلة قصيرة، خطوة واحدة في كل مرة. الإجابات التقريبية مقبولة.",
    proto: "نموذج أولي فقط — لا يُرسل أو يُحفظ أي شيء تكتبه هنا. إعادة التحميل أو مغادرة الصفحة تمسحه.",
    stageTitle: "في أي مرحلة أنت؟", required: "مطلوب", optional: "اختياري",
    unknown: "لا أعرف / غير متاح بعد", currency: "عملة المبالغ", currencyHelp: "لا نقوم بتحويل العملات.",
    amountPh: "مثال: 25000", errRequired: "يرجى الإجابة، أو اختيار «لا أعرف» عند توفره.", errNumber: "أدخل رقماً يساوي صفراً أو أكثر.",
    errStage: "يرجى اختيار المرحلة.", cont: "متابعة", prev: "رجوع", step: (a: number, b: number) => `الخطوة ${a} من ${b}`,
    save: "احفظ وعد لاحقاً", saveNote: "غير متاح في هذا النموذج الأولي — لا يُحفظ أي شيء.",
    docsTitle: "المستندات (اختياري)", docsIntro: "أمثلة لمرحلتك:",
    fileNotice: "نموذج أولي فقط — تبقى الملفات في هذا العرض داخل المتصفح ولا تُرسل أو تُخزَّن. لا تختر مستندات سرية حقيقية.",
    accepted: "الأنواع المقبولة: PDF، XLS/XLSX، CSV، JPG/PNG", browse: "تصفح الملفات", camera: "التقط صورة", drop: "أو اسحب الملفات وأفلتها هنا",
    noDocs: "ليست لدي مستندات", noDocsOn: "تم: لا مستندات حالياً.", remove: "إزالة", rejected: "تم تجاهلها (نوع غير مقبول):",
    reviewTitle: "راجع إجاباتك", edit: "تعديل", files: "الملفات المختارة", none: "لا يوجد", noAnswer: "—",
    finish: "إنهاء (نموذج أولي)", doneTitle: "اكتمل النموذج الأولي",
    done: "لم تُرسل أو تُحفظ أي بيانات، ولم يُجرَ أي تقييم مهني. تختفي إجاباتك واختيارات الملفات عند مغادرة الصفحة أو إعادة تحميلها.",
    restart: "ابدأ من جديد", stage: "المرحلة",
  },
};

const inputCls = "mt-2 block w-full rounded-md border border-input bg-background px-3 py-3 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function IntakePage() {
  const { lang } = useLang();
  const t = ui[lang];
  const L = (b: Bi) => b[lang];
  const [stage, setStage] = useState<Stage | null>(null);
  const [step, setStep] = useState(0); // 0 = stage, 1..n = questions, n+1 = docs, n+2 = review, n+3 = done
  const [answers, setAnswers] = useState<Answers>({});
  const [currency, setCurrency] = useState<string>("SAR");
  const [files, setFiles] = useState<File[]>([]);
  const [rejected, setRejected] = useState<string[]>([]);
  const [noDocs, setNoDocs] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saveMsg, setSaveMsg] = useState(false);
  const browseRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const steps = stage ? stepsFor(stage) : [];
  const n = steps.length;
  const total = n + 2; // stage + questions + docs + review
  const docsStep = n + 1, reviewStep = n + 2, doneStep = n + 3;

  const go = (s: number) => { setErrors({}); setSaveMsg(false); setStep(s); requestAnimationFrame(() => headingRef.current?.focus()); };
  const set = (id: string, v: string) => { setAnswers(a => ({ ...a, [id]: v })); setErrors(e => { const { [id]: _x, ...r } = e; return r; }); };

  const next = () => {
    if (step === 0) { if (!stage) return setErrors({ stage: t.errStage }); return go(1); }
    if (step >= 1 && step <= n) {
      const errs = validateStep(steps[step - 1], answers);
      if (Object.keys(errs).length) return setErrors(Object.fromEntries(Object.entries(errs).map(([k, v]) => [k, v === "number" ? t.errNumber : t.errRequired])));
    }
    go(step + 1);
  };

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const arr = Array.from(list);
    setFiles(f => [...f, ...arr.filter(x => isAcceptedFile(x.name))]);
    setRejected(arr.filter(x => !isAcceptedFile(x.name)).map(x => x.name));
    if (arr.length) setNoDocs(false);
  };
  const onDrop = (e: DragEvent) => { e.preventDefault(); addFiles(e.dataTransfer.files); };

  const reset = () => { setStage(null); setAnswers({}); setFiles([]); setRejected([]); setNoDocs(false); go(0); };

  const display = (f: Field) => {
    const v = answers[f.id];
    if (!v) return t.noAnswer;
    if (v === UNKNOWN) return t.unknown;
    if (f.options) return L(f.options.find(o => o.value === v)?.label ?? { en: v, ar: v });
    if (f.type === "amount") return `${v} ${currency}`;
    return v;
  };

  return (
    <div dir={lang === "ar" ? "rtl" : "ltr"} lang={lang} className="bg-secondary/40">
      <div className="container-page max-w-3xl py-8 md:py-12">
        <Link to="/business-xray" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:underline">
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden />{t.back}
        </Link>
        <p className="mt-4 text-sm font-medium text-primary">{t.eyebrow}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-normal md:text-4xl">{t.title}</h1>
        <p className="mt-3 text-muted-foreground">{t.intro}</p>
        <div className="mt-5"><Notice>{t.proto}</Notice></div>

        {step < doneStep && (
          <div className="mt-6" aria-live="polite">
            <p className="text-sm font-medium">{t.step(Math.min(step + 1, total + 1), stage ? total + 1 : 1 + 4)}</p>
            <div className="mt-2 h-2 rounded-full bg-border" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={stage ? Math.round((step / (total)) * 100) : 0}>
              <div className="h-2 rounded-full bg-gold transition-all" style={{ width: `${stage ? (step / total) * 100 : 0}%` }} />
            </div>
          </div>
        )}

        <section className="mt-6 rounded-lg border bg-card p-5 shadow-sm md:p-8">
          {step === 0 && (
            <fieldset>
              <legend><h2 ref={headingRef} tabIndex={-1} className="text-2xl font-semibold outline-none">{t.stageTitle} <span className="text-sm font-normal text-destructive">* {t.required}</span></h2></legend>
              <div className="mt-5 grid gap-3">
                {stageOptions.map(s => (
                  <label key={s.value} className={`flex min-h-16 cursor-pointer items-start gap-3 rounded-md border p-4 focus-within:ring-2 focus-within:ring-ring ${stage === s.value ? "border-primary bg-primary/5" : ""}`}>
                    <input type="radio" name="stage" value={s.value} checked={stage === s.value} onChange={() => { setStage(s.value); setErrors({}); }} className="mt-1 h-5 w-5 accent-primary" />
                    <span><span className="block font-semibold">{L(s.label)}</span><span className="text-sm text-muted-foreground">{L(s.hint)}</span></span>
                  </label>
                ))}
              </div>
              {errors.stage && <p role="alert" className="mt-3 text-sm text-destructive">{errors.stage}</p>}
            </fieldset>
          )}

          {step >= 1 && step <= n && (() => {
            const s = steps[step - 1];
            const hasAmount = s.fields.some(f => f.type === "amount");
            return (
              <div>
                <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-semibold outline-none">{L(s.title)}</h2>
                {hasAmount && (
                  <div className="mt-5">
                    <label htmlFor="currency" className="font-medium">{t.currency}</label>
                    <p className="text-sm text-muted-foreground">{t.currencyHelp}</p>
                    <select id="currency" value={currency} onChange={e => setCurrency(e.target.value)} className={inputCls}>
                      {currencies.map(c => <option key={c} value={c}>{c === "other" ? (lang === "ar" ? "أخرى" : "Other") : c}</option>)}
                    </select>
                  </div>
                )}
                <div className="mt-5 space-y-6">
                  {s.fields.map(f => <FieldInput key={f.id} f={f} v={answers[f.id] ?? ""} set={set} err={errors[f.id]} t={t} L={L} currency={currency} />)}
                </div>
              </div>
            );
          })()}

          {stage && step === docsStep && (
            <div>
              <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-semibold outline-none">{t.docsTitle}</h2>
              <p className="mt-2 text-muted-foreground">{t.docsIntro} {L(docExamples[stage])}</p>
              <div className="mt-4 flex gap-3 rounded-md border border-destructive/40 bg-destructive/5 p-4 text-sm font-medium" role="note">
                <ShieldAlert className="h-5 w-5 shrink-0 text-destructive" aria-hidden />{t.fileNotice}
              </div>
              <p className="mt-4 text-sm text-muted-foreground">{t.accepted}</p>
              <div onDragOver={e => e.preventDefault()} onDrop={onDrop} className="mt-3 rounded-md border-2 border-dashed p-5 text-center">
                <div className="flex flex-wrap justify-center gap-3">
                  <Button type="button" size="lg" variant="outline" className="min-h-12" onClick={() => browseRef.current?.click()}><FileUp aria-hidden />{t.browse}</Button>
                  <Button type="button" size="lg" variant="outline" className="min-h-12" onClick={() => cameraRef.current?.click()}><Camera aria-hidden />{t.camera}</Button>
                </div>
                <p className="mt-3 text-sm text-muted-foreground">{t.drop}</p>
                <input ref={browseRef} type="file" multiple accept={acceptedExtensions.join(",")} className="sr-only" tabIndex={-1} aria-hidden onChange={e => { addFiles(e.target.files); e.target.value = ""; }} />
                <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} aria-hidden onChange={e => { addFiles(e.target.files); e.target.value = ""; }} />
              </div>
              {rejected.length > 0 && <p role="alert" className="mt-3 text-sm text-destructive">{t.rejected} {rejected.join(", ")}</p>}
              {files.length > 0 && (
                <ul className="mt-4 divide-y rounded-md border">
                  {files.map((f, i) => (
                    <li key={`${f.name}-${i}`} className="flex items-center justify-between gap-3 p-3 text-sm">
                      <span className="break-all">{f.name}</span>
                      <Button type="button" variant="ghost" size="sm" className="min-h-11" onClick={() => setFiles(fs => fs.filter((_, j) => j !== i))} aria-label={`${t.remove} ${f.name}`}><Trash2 aria-hidden />{t.remove}</Button>
                    </li>
                  ))}
                </ul>
              )}
              <label className="mt-5 flex min-h-12 cursor-pointer items-center gap-3">
                <input type="checkbox" checked={noDocs} onChange={e => { setNoDocs(e.target.checked); if (e.target.checked) setFiles([]); }} className="h-5 w-5 accent-primary" />
                <span className="font-medium">{t.noDocs}</span>
              </label>
              {noDocs && <p className="text-sm text-muted-foreground">{t.noDocsOn}</p>}
            </div>
          )}

          {stage && step === reviewStep && (
            <div>
              <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-semibold outline-none">{t.reviewTitle}</h2>
              <dl className="mt-4 divide-y border-y">
                <div className="grid gap-1 py-3 sm:grid-cols-2"><dt className="font-medium">{t.stage}</dt><dd>{L(stageOptions.find(s => s.value === stage)!.label)}</dd></div>
              </dl>
              {steps.map((s, i) => (
                <div key={s.id} className="mt-6">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-lg font-semibold">{L(s.title)}</h3>
                    <Button type="button" variant="link" className="min-h-11" onClick={() => go(i + 1)}>{t.edit}</Button>
                  </div>
                  <dl className="divide-y border-y">
                    {s.fields.map(f => <div key={f.id} className="grid gap-1 py-3 sm:grid-cols-2"><dt className="text-sm text-muted-foreground">{L(f.label)}</dt><dd className="break-words">{display(f)}</dd></div>)}
                  </dl>
                </div>
              ))}
              <div className="mt-6">
                <div className="flex items-center justify-between gap-3"><h3 className="text-lg font-semibold">{t.files}</h3><Button type="button" variant="link" className="min-h-11" onClick={() => go(docsStep)}>{t.edit}</Button></div>
                <p className="border-y py-3">{files.length ? files.map(f => f.name).join(", ") : noDocs ? t.noDocs : t.none}</p>
              </div>
            </div>
          )}

          {stage && step === doneStep && (
            <div className="text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-primary" aria-hidden />
              <h2 ref={headingRef} tabIndex={-1} className="mt-3 text-2xl font-semibold outline-none">{t.doneTitle}</h2>
              <p className="mx-auto mt-3 max-w-xl text-muted-foreground">{t.done}</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button type="button" size="lg" variant="outline" onClick={reset}>{t.restart}</Button>
                <Button asChild size="lg"><Link to="/business-xray">{t.back}</Link></Button>
              </div>
            </div>
          )}

          {step < doneStep && (
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t pt-5">
              <div className="flex flex-wrap gap-3">
                {step > 0 && <Button type="button" size="lg" variant="outline" className="min-h-12" onClick={() => go(step - 1)}><ArrowLeft className="rtl:rotate-180" aria-hidden />{t.prev}</Button>}
                {step > 0 && <Button type="button" size="lg" variant="ghost" className="min-h-12" onClick={() => setSaveMsg(true)}>{t.save}</Button>}
              </div>
              <Button type="button" size="lg" className="min-h-12 bg-gold text-navy hover:bg-gold-soft" onClick={next}>
                {step === reviewStep ? t.finish : t.cont}<ArrowRight className="rtl:rotate-180" aria-hidden />
              </Button>
              {saveMsg && <p role="status" className="w-full text-sm text-muted-foreground">{t.saveNote}</p>}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function FieldInput({ f, v, set, err, t, L, currency }: {
  f: Field; v: string; set: (id: string, v: string) => void; err?: string; t: (typeof ui)["en"]; L: (b: Bi) => string; currency: string;
}) {
  const id = `f-${f.id}`;
  const desc = [f.help ? `${id}-help` : "", err ? `${id}-err` : ""].filter(Boolean).join(" ") || undefined;
  const unknown = v === UNKNOWN;
  const numeric = f.type === "amount" || f.type === "number";
  const common = { id, "aria-describedby": desc, "aria-invalid": !!err, "aria-required": f.required };
  return (
    <div>
      <label htmlFor={id} className="font-medium">
        {L(f.label)} {f.required ? <span className="text-sm text-destructive">* {t.required}</span> : <span className="text-sm text-muted-foreground">({t.optional})</span>}
      </label>
      {f.help && <p id={`${id}-help`} className="text-sm text-muted-foreground">{L(f.help)}</p>}
      {f.type === "textarea" && <textarea {...common} rows={3} value={v} maxLength={1000} onChange={e => set(f.id, e.target.value)} className={inputCls} />}
      {f.type === "text" && <input {...common} type="text" value={v} maxLength={150} onChange={e => set(f.id, e.target.value)} className={inputCls} />}
      {f.type === "date" && <input {...common} type="date" value={v} onChange={e => set(f.id, e.target.value)} className={inputCls} />}
      {f.type === "select" && (
        <select {...common} value={v} onChange={e => set(f.id, e.target.value)} className={inputCls}>
          <option value="">—</option>
          {f.options!.map(o => <option key={o.value} value={o.value}>{L(o.label)}</option>)}
        </select>
      )}
      {numeric && (
        <>
          <div className="relative">
            <input {...common} type="text" inputMode="decimal" dir="ltr" disabled={unknown} placeholder={f.type === "amount" ? t.amountPh : ""} value={unknown ? "" : v} onChange={e => set(f.id, e.target.value)} className={`${inputCls} ${f.type === "amount" ? "pe-16" : ""} disabled:opacity-50`} />
            {f.type === "amount" && <span className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 pt-2 text-sm text-muted-foreground">{currency}</span>}
          </div>
          <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-3 text-sm">
            <input type="checkbox" checked={unknown} onChange={e => set(f.id, e.target.checked ? UNKNOWN : "")} className="h-5 w-5 accent-primary" />
            {t.unknown}
          </label>
        </>
      )}
      {err && <p id={`${id}-err`} role="alert" className="mt-1 text-sm text-destructive">{err}</p>}
    </div>
  );
}

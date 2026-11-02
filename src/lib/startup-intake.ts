// Startup X-Ray intake: local-only prototype content and rules. Nothing here sends or stores data.
export type Stage = "idea" | "prerevenue" | "operating";
export type Bi = { en: string; ar: string };
export type FieldType = "text" | "textarea" | "select" | "amount" | "number" | "date";

export type Field = {
  id: string;
  type: FieldType;
  label: Bi;
  help?: Bi;
  required?: boolean;
  options?: { value: string; label: Bi }[];
};

export type Step = { id: string; title: Bi; fields: Field[] };

export const UNKNOWN = "__unknown__";
export const currencies = ["SAR", "EGP", "AED", "USD", "other"] as const;

const o = (value: string, en: string, ar: string) => ({ value, label: { en, ar } });

export const stageOptions: { value: Stage; label: Bi; hint: Bi }[] = [
  { value: "idea", label: { en: "Idea stage", ar: "مرحلة الفكرة" }, hint: { en: "No operations yet — still shaping the idea.", ar: "لا توجد عمليات بعد — ما زلت تبلور الفكرة." } },
  { value: "prerevenue", label: { en: "Setting up / pre-revenue", ar: "التأسيس / قبل الإيرادات" }, hint: { en: "Spending to get started, no regular sales yet.", ar: "تنفق على التأسيس ولا توجد مبيعات منتظمة بعد." } },
  { value: "operating", label: { en: "Early operations / revenue", ar: "تشغيل مبكر / إيرادات" }, hint: { en: "Selling to customers and running day to day.", ar: "تبيع للعملاء وتدير العمل يومياً." } },
];

const about: Step = {
  id: "about",
  title: { en: "About your business", ar: "عن مشروعك" },
  fields: [
    { id: "name", type: "text", label: { en: "Business or startup name", ar: "اسم المشروع أو الشركة" }, help: { en: "Optional — a working name is fine.", ar: "اختياري — يكفي اسم مبدئي." } },
    { id: "country", type: "text", required: true, label: { en: "Country", ar: "الدولة" }, help: { en: "Where you operate or plan to.", ar: "حيث تعمل أو تخطط للعمل." } },
    { id: "industry", type: "text", required: true, label: { en: "Industry", ar: "المجال" }, help: { en: "For example: food delivery, software, retail.", ar: "مثال: توصيل طعام، برمجيات، تجزئة." } },
    { id: "model", type: "select", required: true, label: { en: "How do you (or will you) make money?", ar: "كيف تحقق (أو ستحقق) الدخل؟" }, options: [
      o("product", "Selling products", "بيع منتجات"), o("service", "Selling services", "تقديم خدمات"), o("subscription", "Subscriptions", "اشتراكات"), o("marketplace", "Marketplace / commission", "منصة / عمولة"), o("other", "Other / not sure yet", "أخرى / لست متأكداً بعد"),
    ] },
    { id: "role", type: "select", required: true, label: { en: "Your role", ar: "دورك" }, options: [
      o("founder", "Founder / co-founder", "مؤسس / شريك مؤسس"), o("owner", "Owner / manager", "مالك / مدير"), o("other", "Other", "أخرى"),
    ] },
    { id: "team", type: "number", label: { en: "Team size (including you)", ar: "عدد الفريق (بما فيهم أنت)" } },
    { id: "startDate", type: "date", label: { en: "When did the business start?", ar: "متى بدأ المشروع؟" }, help: { en: "Optional.", ar: "اختياري." } },
  ],
};

const stageSteps: Record<Stage, Step[]> = {
  idea: [
    { id: "idea", title: { en: "Your idea", ar: "فكرتك" }, fields: [
      { id: "idea", type: "textarea", required: true, label: { en: "Describe the idea in a few sentences", ar: "صف الفكرة في جمل قليلة" } },
      { id: "customer", type: "text", required: true, label: { en: "Who is your target customer?", ar: "من هو عميلك المستهدف؟" } },
      { id: "problem", type: "textarea", required: true, label: { en: "What problem does it solve for them?", ar: "ما المشكلة التي تحلها لهم؟" } },
      { id: "revenueModel", type: "text", label: { en: "How will it earn money?", ar: "كيف ستحقق الدخل؟" } },
    ] },
    { id: "ideaMoney", title: { en: "Rough numbers", ar: "أرقام تقريبية" }, fields: [
      { id: "launchCost", type: "amount", label: { en: "Expected launch costs", ar: "تكاليف الإطلاق المتوقعة" }, help: { en: "A rough guess is fine.", ar: "يكفي تقدير تقريبي." } },
      { id: "funding", type: "amount", label: { en: "Funding or budget available", ar: "التمويل أو الميزانية المتاحة" } },
      { id: "assumptions", type: "textarea", label: { en: "What have you not tested yet?", ar: "ما الافتراضات التي لم تختبرها بعد؟" }, help: { en: "For example: will customers pay this price?", ar: "مثال: هل سيدفع العملاء هذا السعر؟" } },
    ] },
  ],
  prerevenue: [
    { id: "setupMoney", title: { en: "Money so far", ar: "الأموال حتى الآن" }, fields: [
      { id: "invested", type: "amount", required: true, label: { en: "Amount invested so far", ar: "المبلغ المستثمر حتى الآن" } },
      { id: "cash", type: "amount", required: true, label: { en: "Cash available now", ar: "النقد المتاح الآن" } },
      { id: "fixedCosts", type: "amount", required: true, label: { en: "Regular monthly costs", ar: "التكاليف الشهرية الثابتة" }, help: { en: "Rent, salaries, subscriptions.", ar: "إيجار، رواتب، اشتراكات." } },
      { id: "commitments", type: "amount", label: { en: "One-off commitments or loans", ar: "التزامات لمرة واحدة أو قروض" } },
    ] },
    { id: "setupRevenue", title: { en: "Getting to first sales", ar: "الوصول لأول مبيعات" }, fields: [
      { id: "firstRevenue", type: "date", label: { en: "When do you expect first revenue?", ar: "متى تتوقع أول إيرادات؟" }, help: { en: "Optional.", ar: "اختياري." } },
      { id: "currentRevenue", type: "amount", label: { en: "Revenue so far", ar: "الإيرادات حتى الآن" }, help: { en: "Zero is a valid answer.", ar: "الصفر إجابة مقبولة." } },
      { id: "cashPressure", type: "textarea", required: true, label: { en: "What worries you most about cash?", ar: "ما أكثر ما يقلقك بشأن النقد؟" } },
    ] },
  ],
  operating: [
    { id: "opMoney", title: { en: "Monthly picture", ar: "الصورة الشهرية" }, fields: [
      { id: "revenue", type: "amount", required: true, label: { en: "Monthly sales (approx.)", ar: "المبيعات الشهرية (تقريباً)" }, help: { en: "A range like 40–60k is fine — type it in the notes if needed.", ar: "يمكن تقدير نطاق مثل 40–60 ألف." } },
      { id: "directCosts", type: "amount", label: { en: "Cost of what you sell (monthly)", ar: "تكلفة ما تبيعه (شهرياً)" }, help: { en: "Materials, stock, delivery.", ar: "مواد، مخزون، توصيل." } },
      { id: "opex", type: "amount", label: { en: "Other monthly running costs", ar: "تكاليف التشغيل الشهرية الأخرى" } },
      { id: "cash", type: "amount", required: true, label: { en: "Cash available now", ar: "النقد المتاح الآن" } },
      { id: "owedToYou", type: "amount", label: { en: "Money customers owe you", ar: "مبالغ مستحقة لك من العملاء" } },
      { id: "youOwe", type: "amount", label: { en: "Money you owe (suppliers, loans)", ar: "مبالغ مستحقة عليك (موردون، قروض)" } },
    ] },
    { id: "opOps", title: { en: "How it runs", ar: "كيف يعمل المشروع" }, fields: [
      { id: "customers", type: "number", label: { en: "Active customers", ar: "العملاء النشطون" } },
      { id: "channels", type: "text", label: { en: "Where do you sell?", ar: "أين تبيع؟" }, help: { en: "Shop, website, apps, direct sales.", ar: "متجر، موقع، تطبيقات، بيع مباشر." } },
      { id: "bottleneck", type: "textarea", required: true, label: { en: "What slows the business down most?", ar: "ما أكثر ما يبطئ العمل؟" } },
      { id: "bookkeeping", type: "select", required: true, label: { en: "How do you keep your records?", ar: "كيف تحتفظ بسجلاتك المالية؟" }, options: [
        o("none", "Not yet", "لا يوجد بعد"), o("sheet", "Spreadsheet", "جدول بيانات"), o("app", "Accounting app", "تطبيق محاسبة"), o("accountant", "An accountant", "محاسب"), o("other", "Other", "أخرى"),
      ] },
    ] },
  ],
};

const goals: Step = { id: "goals", title: { en: "What you want", ar: "ما الذي تريده" }, fields: [
  { id: "concern", type: "textarea", required: true, label: { en: "Your main concern right now", ar: "أهم ما يقلقك الآن" } },
  { id: "outcome", type: "textarea", required: true, label: { en: "What would a good result look like?", ar: "كيف تبدو النتيجة الجيدة بالنسبة لك؟" } },
] };

export function stepsFor(stage: Stage): Step[] {
  return [about, ...stageSteps[stage], goals];
}

export const docExamples: Record<Stage, Bi> = {
  idea: { en: "Pitch deck, business plan, cost estimates", ar: "عرض تقديمي، خطة عمل، تقديرات تكاليف" },
  prerevenue: { en: "Invoices, receipts, spending sheet, bank statement", ar: "فواتير، إيصالات، جدول مصروفات، كشف حساب بنكي" },
  operating: { en: "Sales report, profit & loss, cash-flow or expense sheet", ar: "تقرير مبيعات، أرباح وخسائر، تدفق نقدي أو جدول مصروفات" },
};

export const acceptedExtensions = [".pdf", ".xls", ".xlsx", ".csv", ".jpg", ".jpeg", ".png"];
export function isAcceptedFile(name: string) {
  const n = name.toLowerCase();
  return acceptedExtensions.some(ext => n.endsWith(ext));
}

export type Answers = Record<string, string>;

/** Returns field ids with an error key: "required" or "number". */
export function validateStep(step: Step, a: Answers): Record<string, "required" | "number"> {
  const errs: Record<string, "required" | "number"> = {};
  for (const f of step.fields) {
    const v = (a[f.id] ?? "").trim();
    if ((f.type === "amount" || f.type === "number") && v && v !== UNKNOWN) {
      const n = Number(v.replace(/,/g, ""));
      if (!Number.isFinite(n) || n < 0) { errs[f.id] = "number"; continue; }
    }
    if (f.required && !v) errs[f.id] = "required";
  }
  return errs;
}

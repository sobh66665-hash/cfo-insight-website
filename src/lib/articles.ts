export type Article = {
  slug: string;
  category: "cash-flow" | "planning" | "reporting" | "gulf";
  minutes: number;
  en: { title: string; excerpt: string; body: string[] };
  ar: { title: string; excerpt: string; body: string[] };
};

export const categories = {
  en: { all: "All", "cash-flow": "Cash flow", planning: "Planning", reporting: "Reporting", gulf: "Gulf region" },
  ar: { all: "الكل", "cash-flow": "التدفق النقدي", planning: "التخطيط", reporting: "التقارير", gulf: "منطقة الخليج" },
};

export const articles: Article[] = [
  {
    slug: "thirteen-week-cash-forecast",
    category: "cash-flow",
    minutes: 5,
    en: {
      title: "Why a 13-week cash forecast is a useful starting point",
      excerpt: "A short-horizon view of cash can surface timing issues before they become problems.",
      body: [
        "Many growing businesses track profit closely but have limited visibility over the timing of cash. A rolling 13-week forecast is one common way to close that gap.",
        "The idea is simple: list expected receipts and payments week by week, then update the forecast regularly against what actually happened.",
        "This sample article is illustrative only and is not financial advice for any specific business.",
      ],
    },
    ar: {
      title: "لماذا يُعد توقع النقد لمدة 13 أسبوعاً نقطة بداية مفيدة",
      excerpt: "رؤية قصيرة المدى للنقد قد تكشف مشكلات التوقيت قبل أن تتفاقم.",
      body: [
        "تتابع كثير من الشركات النامية الأرباح عن كثب لكن رؤيتها لتوقيت النقد محدودة. التوقع المتجدد لمدة 13 أسبوعاً طريقة شائعة لسد هذه الفجوة.",
        "الفكرة بسيطة: سجّل المقبوضات والمدفوعات المتوقعة أسبوعياً، ثم حدّث التوقع بانتظام مقارنة بما حدث فعلاً.",
        "هذا المقال نموذجي للتوضيح فقط وليس نصيحة مالية لأي شركة بعينها.",
      ],
    },
  },
  {
    slug: "budget-vs-forecast",
    category: "planning",
    minutes: 4,
    en: {
      title: "Budget vs. forecast: what's the difference?",
      excerpt: "Budgets set intent; forecasts reflect the latest expectations. Both have a role.",
      body: [
        "A budget is typically set once a year and expresses what the business plans to achieve. A forecast is updated as conditions change.",
        "Comparing the two helps leadership understand where and why the business is diverging from plan.",
        "This sample article is illustrative only and is not financial advice.",
      ],
    },
    ar: {
      title: "الموازنة مقابل التوقع: ما الفرق؟",
      excerpt: "الموازنة تحدد النية، والتوقع يعكس أحدث التقديرات. ولكل منهما دوره.",
      body: [
        "تُعد الموازنة عادة مرة في السنة وتعبّر عما تخطط الشركة لتحقيقه، بينما يُحدَّث التوقع مع تغير الظروف.",
        "تساعد المقارنة بينهما الإدارة على فهم أين ولماذا تنحرف الشركة عن الخطة.",
        "هذا المقال نموذجي للتوضيح فقط وليس نصيحة مالية.",
      ],
    },
  },
  {
    slug: "monthly-management-pack",
    category: "reporting",
    minutes: 6,
    en: {
      title: "What belongs in a monthly management pack",
      excerpt: "A focused set of reports and KPIs beats a long spreadsheet nobody reads.",
      body: [
        "A good management pack usually combines a short commentary, core financial statements, and a handful of KPIs linked to the business's priorities.",
        "The right content depends on the business — the goal is to support decisions, not to report everything.",
        "This sample article is illustrative only and is not financial advice.",
      ],
    },
    ar: {
      title: "ما الذي يجب أن يتضمنه التقرير الإداري الشهري",
      excerpt: "مجموعة مركزة من التقارير والمؤشرات أفضل من جدول طويل لا يقرأه أحد.",
      body: [
        "يجمع التقرير الإداري الجيد عادة تعليقاً قصيراً والقوائم المالية الأساسية وعدداً محدوداً من المؤشرات المرتبطة بأولويات الشركة.",
        "يعتمد المحتوى المناسب على طبيعة الشركة — الهدف هو دعم القرارات وليس الإبلاغ عن كل شيء.",
        "هذا المقال نموذجي للتوضيح فقط وليس نصيحة مالية.",
      ],
    },
  },
  {
    slug: "entering-gcc-finance-checklist",
    category: "gulf",
    minutes: 5,
    en: {
      title: "Finance questions to ask before entering a GCC market",
      excerpt: "A general checklist of planning topics to discuss with your advisers.",
      body: [
        "Entering a new market raises questions about entity structure, banking, reporting and tax obligations that vary by jurisdiction.",
        "Planning these early — with qualified local legal and tax advisers — can reduce surprises later.",
        "This sample article is illustrative only and is not legal, tax or financial advice.",
      ],
    },
    ar: {
      title: "أسئلة مالية قبل دخول سوق خليجي",
      excerpt: "قائمة عامة بمواضيع التخطيط لمناقشتها مع مستشاريك.",
      body: [
        "يطرح دخول سوق جديد أسئلة حول هيكل الكيان والخدمات المصرفية والتقارير والالتزامات الضريبية التي تختلف حسب الدولة.",
        "التخطيط المبكر لهذه المسائل — مع مستشارين قانونيين وضريبيين محليين مؤهلين — قد يقلل المفاجآت لاحقاً.",
        "هذا المقال نموذجي للتوضيح فقط وليس نصيحة قانونية أو ضريبية أو مالية.",
      ],
    },
  },
];

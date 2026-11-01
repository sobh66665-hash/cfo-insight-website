import { z } from "zod";
import { businessXray } from "@/lib/business-xray";

export const helperInput = z
  .object({ question: z.string().trim().min(3).max(600), lang: z.enum(["en", "ar"]) })
  .strict();
export const answerIds = [
  "scope",
  "timing",
  "boundaries",
  "evidence",
  "deliverables",
  "contact",
] as const;
export const answerSelection = z.object({ topic: z.enum(answerIds) }).strict();
export type AnswerId = (typeof answerIds)[number];

export function approvedAnswer(topic: AnswerId, lang: "en" | "ar") {
  const content = businessXray[lang];
  switch (topic) {
    case "timing":
      return content.faqs[0]?.[1] ?? "";
    case "scope":
      return `${content.faqs[1]?.[1] ?? ""}\n\n${content.areas.map((a) => a.title).join(" · ")}\n\n${content.includes.join("\n")}`;
    case "boundaries":
      return content.boundaries;
    case "evidence":
      return content.faqs[2]?.[1] ?? "";
    case "deliverables":
      return content.deliverables.map(([title, body]) => `${title}: ${body}`).join("\n\n");
    case "contact":
      return null;
  }
}

export const helperCopy = {
  en: {
    title: "Questions about Business X-Ray 360°?",
    label: "Your question",
    ask: "Ask",
    stop: "Stop",
    waiting: "Checking the approved page content…",
    note: "Lovable AI selects answers from this page only. Questions are sent to Lovable AI; this app does not save them. Do not include confidential or personal information.",
    contact:
      "This question needs a conversation with CFO Insight. Explore the Contact form; in this preview nothing is sent or stored.",
    contactAction: "Open Contact form",
    source: "Source: approved Business X-Ray 360° page",
    error: "The helper could not answer. Please use Contact.",
    invalid: "Enter a question between 3 and 600 characters.",
    stopped: "Stopped. No answer was generated.",
  },
  ar: {
    title: "لديك سؤال عن تشخيص الأعمال 360°؟",
    label: "سؤالك",
    ask: "اسأل",
    stop: "إيقاف",
    waiting: "جارٍ الرجوع إلى محتوى الصفحة المعتمد…",
    note: "يختار Lovable AI الإجابات من هذه الصفحة فقط. تُرسل الأسئلة إلى Lovable AI ولا يحفظها هذا التطبيق. لا تُضمّن معلومات سرية أو شخصية.",
    contact:
      "يحتاج هذا السؤال إلى محادثة مع CFO Insight. استعرض نموذج التواصل؛ في هذه المعاينة لا يُرسل أو يُخزّن أي شيء.",
    contactAction: "افتح نموذج التواصل",
    source: "المصدر: صفحة تشخيص الأعمال 360° المعتمدة",
    error: "تعذّر تقديم إجابة. يرجى استخدام نموذج التواصل.",
    invalid: "أدخل سؤالاً من 3 إلى 600 حرف.",
    stopped: "تم الإيقاف. لم تُنتج إجابة.",
  },
};

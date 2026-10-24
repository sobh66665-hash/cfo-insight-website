import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Use (Draft) — CFO Insight" },
      { name: "description", content: "Draft website terms template pending legal review." },
      { property: "og:title", content: "Terms — CFO Insight" },
      { property: "og:description", content: "Draft terms of use template." },
    ],
  }),
  component: () => (
    <LegalPage
      en={{ title: "Terms of Use", sections: [
        ["Use of this website", "[Terms governing access to and use of the website.]"],
        ["No advice", "[Website content is general information and not financial, tax or legal advice.]"],
        ["Engagements", "[Services are provided only under a separate signed engagement letter.]"],
        ["Liability", "[Limitation of liability wording — for legal review.]"],
        ["Governing law", "[Jurisdiction — to be confirmed.]"],
      ] }}
      ar={{ title: "شروط الاستخدام", sections: [
        ["استخدام الموقع", "[الشروط التي تحكم الوصول إلى الموقع واستخدامه.]"],
        ["لا توجد نصيحة", "[محتوى الموقع معلومات عامة وليس نصيحة مالية أو ضريبية أو قانونية.]"],
        ["التعاقدات", "[تُقدَّم الخدمات فقط بموجب خطاب تعاقد منفصل وموقّع.]"],
        ["المسؤولية", "[صياغة تحديد المسؤولية — للمراجعة القانونية.]"],
        ["القانون الحاكم", "[الولاية القضائية — سيتم تأكيدها.]"],
      ] }}
    />
  ),
});

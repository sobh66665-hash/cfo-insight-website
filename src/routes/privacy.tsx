import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy (Draft) — CFO Insight" },
      { name: "description", content: "Draft privacy policy template pending legal review." },
      { property: "og:title", content: "Privacy Policy — CFO Insight" },
      { property: "og:description", content: "Draft privacy policy template." },
    ],
  }),
  component: () => (
    <LegalPage
      en={{ title: "Privacy Policy", sections: [
        ["Information we collect", "[Describe the data collected via contact and client brief forms.]"],
        ["How we use it", "[Describe purposes, e.g. responding to enquiries and scoping engagements.]"],
        ["Storage and security", "[Describe where data is stored, retention periods and safeguards.]"],
        ["Your rights", "[Describe access, correction and deletion rights under applicable law.]"],
        ["Contact", "[Privacy contact details — to be provided.]"],
      ] }}
      ar={{ title: "سياسة الخصوصية", sections: [
        ["المعلومات التي نجمعها", "[وصف البيانات التي يتم جمعها عبر نماذج التواصل وملخص العميل.]"],
        ["كيف نستخدمها", "[وصف الأغراض، مثل الرد على الاستفسارات وتحديد نطاق التعاون.]"],
        ["التخزين والأمان", "[وصف مكان تخزين البيانات ومدة الاحتفاظ والضمانات.]"],
        ["حقوقك", "[وصف حقوق الوصول والتصحيح والحذف وفق القانون المعمول به.]"],
        ["التواصل", "[بيانات التواصل الخاصة بالخصوصية — سيتم توفيرها.]"],
      ] }}
    />
  ),
});

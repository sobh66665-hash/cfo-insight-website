import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "ar";

const LangContext = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({
  lang: "en",
  setLang: () => {},
});

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const saved = window.localStorage.getItem("cfo-lang");
    if (saved === "ar" || saved === "en") setLangState(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const setLang = (l: Lang) => {
    setLangState(l);
    window.localStorage.setItem("cfo-lang", l);
  };

  return <LangContext.Provider value={{ lang, setLang }}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}

/** Pick the content block for the active language. */
export function useT<T>(content: { en: T; ar: T }): T {
  return content[useLang().lang];
}

export const common = {
  en: {
    brand: "CFO Insight",
    nav: {
      home: "Home",
      services: "Services",
      businessXray: "Business X-Ray 360°",
      industries: "Who We Help",
      about: "About",
      insights: "Insights",
      contact: "Contact",
    },
    login: "Client Login",
    brief: "Submit a Brief",
    switchTo: "العربية",
    switchLabel: "Switch language to Arabic",
    menu: "Menu",
    close: "Close",
    footerTag: "Independent CFO advisory for founders, SMEs and growing businesses.",
    privacy: "Privacy Policy",
    terms: "Terms",
    rights: "All rights reserved.",
    demoNote: "Preview build — draft content for review.",
    ctaTitle: "Ready for clearer financial decisions?",
    ctaBody: "Share a short brief about your business and we'll suggest a sensible starting point.",
    ctaBtn: "Start your client brief",
    ctaSecondary: "Contact us",
  },
  ar: {
    brand: "CFO Insight",
    nav: {
      home: "الرئيسية",
      services: "الخدمات",
      businessXray: "تشخيص الأعمال 360°",
      industries: "من نخدم",
      about: "من نحن",
      insights: "رؤى ومقالات",
      contact: "تواصل معنا",
    },
    login: "دخول العملاء",
    brief: "أرسل ملخصاً",
    switchTo: "English",
    switchLabel: "تغيير اللغة إلى الإنجليزية",
    menu: "القائمة",
    close: "إغلاق",
    footerTag: "استشارات مالية مستقلة بمستوى المدير المالي لرواد الأعمال والشركات الصغيرة والمتوسطة والشركات النامية.",
    privacy: "سياسة الخصوصية",
    terms: "الشروط",
    rights: "جميع الحقوق محفوظة.",
    demoNote: "نسخة معاينة — محتوى مبدئي قيد المراجعة.",
    ctaTitle: "هل أنت مستعد لقرارات مالية أوضح؟",
    ctaBody: "شاركنا ملخصاً قصيراً عن عملك وسنقترح نقطة بداية مناسبة.",
    ctaBtn: "ابدأ ملخص العميل",
    ctaSecondary: "تواصل معنا",
  },
};

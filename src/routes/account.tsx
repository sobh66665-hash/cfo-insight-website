import { createFileRoute } from "@tanstack/react-router";
import { FileText, Inbox, MessageSquare } from "lucide-react";
import { Notice } from "@/components/site/Layout";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      { title: "Client Dashboard (Preview) — CFO Insight" },
      { name: "description", content: "Layout preview of the CFO Insight client dashboard." },
      { property: "og:title", content: "Client Dashboard Preview" },
      { property: "og:description", content: "Dashboard layout preview." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Account,
});

const icons = [FileText, Inbox, MessageSquare];
const c = {
  en: { title: "Client dashboard", note: "Layout preview only. You are not signed in, and no client data is loaded or stored.", cards: [["Your briefs", "No briefs yet."], ["Reports", "No reports shared yet."], ["Messages", "No messages yet."]] },
  ar: { title: "لوحة تحكم العميل", note: "معاينة للتصميم فقط. لم تسجّل الدخول، ولا يتم تحميل أو تخزين أي بيانات عملاء.", cards: [["ملخصاتك", "لا توجد ملخصات بعد."], ["التقارير", "لا توجد تقارير مشتركة بعد."], ["الرسائل", "لا توجد رسائل بعد."]] },
};

function Account() {
  const t = useT(c);
  return (
    <section className="container-page py-14">
      <h1 className="text-4xl font-semibold">{t.title}</h1>
      <div className="mt-5"><Notice>{t.note}</Notice></div>
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {t.cards.map(([h, empty], i) => {
          const Icon = icons[i] ?? FileText;
          return (
            <div key={h} className="rounded-xl border bg-card p-6">
              <h2 className="flex items-center gap-2 text-xl font-semibold"><Icon className="h-5 w-5 text-gold" aria-hidden />{h}</h2>
              <p className="mt-6 rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">{empty}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

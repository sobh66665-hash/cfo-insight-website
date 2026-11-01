import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { businessXray } from "@/lib/business-xray";
import { useT } from "@/lib/i18n";

export function BusinessXrayTeaser() {
  const t = useT(businessXray);
  return (
    <section className="border-y bg-secondary">
      <div className="container-page grid gap-6 py-12 md:grid-cols-[1fr_auto] md:items-center">
        <div>
          <h2 className="text-3xl font-semibold tracking-normal"><bdi>{t.name}</bdi></h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">{t.teaser}</p>
        </div>
        <Button asChild size="lg" className="h-auto whitespace-normal py-3 text-start">
          <Link to="/business-xray">{t.explore}<ArrowRight className="rtl:rotate-180" aria-hidden /></Link>
        </Button>
      </div>
    </section>
  );
}
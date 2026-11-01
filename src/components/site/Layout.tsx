import { Link } from "@tanstack/react-router";
import { Menu, X, Languages } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { common, useLang, useT } from "@/lib/i18n";
import { Button } from "@/components/ui/button";

const navItems = [
  { to: "/", key: "home" },
  { to: "/services", key: "services" },
  { to: "/business-xray", key: "businessXray" },
  { to: "/industries", key: "industries" },
  { to: "/about", key: "about" },
  { to: "/insights", key: "insights" },
  { to: "/contact", key: "contact" },
] as const;

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="CFO Insight home">
      <span className="grid h-9 w-9 place-items-center rounded-md bg-navy font-display text-lg font-semibold text-gold">
        CI
      </span>
      <span className="font-display text-xl font-semibold tracking-tight">CFO Insight</span>
    </Link>
  );
}

function LangSwitch({ className = "" }: { className?: string }) {
  const { lang, setLang } = useLang();
  const t = useT(common);
  return (
    <button
      type="button"
      onClick={() => setLang(lang === "en" ? "ar" : "en")}
      aria-label={t.switchLabel}
      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground ${className}`}
    >
      <Languages className="h-4 w-4" aria-hidden />
      <span lang={lang === "en" ? "ar" : "en"}>{t.switchTo}</span>
    </button>
  );
}

export function SiteHeader() {
  const t = useT(common);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:m-2 focus:rounded focus:bg-card focus:p-2">
        Skip to content
      </a>
      <div className="container-page flex min-h-16 items-center justify-between gap-4 lg:grid lg:grid-cols-[auto_1fr] lg:gap-y-0">
        <Logo />
        <nav aria-label="Primary" className="hidden lg:order-last lg:col-span-2 lg:block lg:justify-self-center lg:pb-3">
          <ul className="flex items-center gap-1">
            {navItems.map((n) => (
              <li key={n.to}>
                <Link
                  to={n.to}
                  activeOptions={{ exact: n.to === "/" }}
                  className="rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground"
                  activeProps={{ className: "text-foreground font-medium" }}
                >
                  {t.nav[n.key]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hidden min-h-16 items-center justify-end gap-2 lg:flex">
          <Button asChild variant="outline" size="sm"><Link to="/audit">{t.nav.home === "Home" ? "Audit workspace" : "مساحة التدقيق"}</Link></Button>
          <LangSwitch />
          <Link to="/login" className="btn btn-outline !py-2 text-sm">{t.login}</Link>
          <Link to="/client-brief" className="btn btn-navy !py-2 text-sm">{t.brief}</Link>
        </div>
        <button
          type="button"
          className="rounded-md p-2 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? t.close : t.menu}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t bg-background lg:hidden">
          <ul className="container-page flex flex-col py-3">
            {navItems.map((n) => (
              <li key={n.to}>
                <Link to={n.to} onClick={() => setOpen(false)} className="block rounded-md px-2 py-3 text-base hover:bg-secondary">
                  {t.nav[n.key]}
                </Link>
              </li>
            ))}
            <li className="mt-3 flex flex-wrap gap-2 border-t pt-4">
              <Link to="/client-brief" onClick={() => setOpen(false)} className="btn btn-navy flex-1">{t.brief}</Link>
              <Link to="/login" onClick={() => setOpen(false)} className="btn btn-outline flex-1">{t.login}</Link>
            </li>
            <li className="mt-2"><LangSwitch /></li>
            <li><Button asChild variant="outline" className="mt-2"><Link to="/audit" onClick={() => setOpen(false)}>{t.nav.home === "Home" ? "Audit workspace" : "مساحة التدقيق"}</Link></Button></li>
          </ul>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  const t = useT(common);
  return (
    <footer className="bg-navy text-navy-foreground">
      <div className="container-page grid gap-10 py-14 md:grid-cols-3">
        <div>
          <p className="font-display text-2xl font-semibold">CFO Insight</p>
          <p className="mt-3 max-w-xs text-sm text-navy-muted">{t.footerTag}</p>
        </div>
        <ul className="grid grid-cols-2 gap-2 text-sm">
          {navItems.map((n) => (
            <li key={n.to}><Link to={n.to} className="text-navy-muted hover:text-gold">{t.nav[n.key]}</Link></li>
          ))}
          <li><Link to="/client-brief" className="text-navy-muted hover:text-gold">{t.brief}</Link></li>
          <li><Link to="/login" className="text-navy-muted hover:text-gold">{t.login}</Link></li>
        </ul>
        <div className="text-sm text-navy-muted">
          <p>[Email — to be provided]</p>
          <p className="mt-1">[Phone — to be provided]</p>
          <p className="mt-1">[Office location — to be provided]</p>
        </div>
      </div>
      <div className="border-t border-navy-muted/20">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-navy-muted md:flex-row md:justify-between">
          <p>© {new Date().getFullYear()} CFO Insight. {t.rights} · {t.demoNote}</p>
          <p className="flex gap-4">
            <Link to="/privacy" className="hover:text-gold">{t.privacy}</Link>
            <Link to="/terms" className="hover:text-gold">{t.terms}</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

export function PageHero({ eyebrow, title, body }: { eyebrow: string; title: string; body?: string }) {
  return (
    <section className="bg-navy-gradient text-navy-foreground">
      <div className="container-page py-16 md:py-24">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight md:text-6xl">{title}</h1>
        {body && <p className="mt-5 max-w-2xl text-lg text-navy-muted">{body}</p>}
      </div>
    </section>
  );
}

export function Notice({ children, tone = "gold" }: { children: ReactNode; tone?: "gold" | "muted" }) {
  return (
    <div
      role="note"
      className={`rounded-lg border px-4 py-3 text-sm ${tone === "gold" ? "border-gold/50 bg-accent text-accent-foreground" : "bg-muted text-muted-foreground"}`}
    >
      {children}
    </div>
  );
}

export function CtaBand() {
  const t = useT(common);
  return (
    <section className="container-page py-20">
      <div className="bg-navy-gradient flex flex-col items-start gap-6 rounded-2xl p-10 text-navy-foreground md:flex-row md:items-center md:justify-between md:p-14">
        <div>
          <h2 className="text-3xl font-semibold md:text-4xl">{t.ctaTitle}</h2>
          <p className="mt-3 max-w-xl text-navy-muted">{t.ctaBody}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/client-brief" className="btn btn-gold">{t.ctaBtn}</Link>
          <Link to="/contact" className="btn btn-ghost-light">{t.ctaSecondary}</Link>
        </div>
      </div>
    </section>
  );
}

export function FieldError({ id, msg }: { id: string; msg?: string | undefined }) {
  if (!msg) return null;
  return <p id={id} className="mt-1.5 text-sm text-destructive">{msg}</p>;
}

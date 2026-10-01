import { Link } from "@tanstack/react-router";
import { LanguageToggle } from "./LanguageToggle";
import { ThemeToggle } from "./ThemeToggle";
import { useI18n } from "@/lib/use-i18n";
export function SiteHeader() {
  const { t, lang } = useI18n();
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link to="/" className="brand">
          <img src="/logo.svg" width="40" height="40" alt="" />
          <span>
            URAdvisor
            <span className="brand-caption">
              {lang === "ar" ? "اختيار أوضح. باقة أنسب." : "YOUR PLAN, MADE CLEAR."}
            </span>
          </span>
        </Link>
        <nav aria-label={lang === "ar" ? "التنقل الرئيسي" : "Main navigation"} className="site-nav">
          {(
            [
              ["/", "nav.advisor"],
              ["/pricing", "nav.pricing"],
              ["/coverage", "nav.coverage"],
              ["/faq", "nav.faq"],
            ] as const
          ).map(([to, key]) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: true }}
              activeProps={{ className: "nav-active" }}
            >
              {t(key)}
            </Link>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <LanguageToggle className="h-10 px-3 border border-border bg-card" />
          <ThemeToggle className="size-10 rounded-full border border-border" />
        </div>
      </div>
    </header>
  );
}

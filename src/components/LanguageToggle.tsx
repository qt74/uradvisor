import { Languages } from "lucide-react";
import { useI18n } from "@/lib/use-i18n";

export function LanguageToggle({ className = "" }: { className?: string }) {
  const { lang, setLang, t } = useI18n();

  return (
    <button
      type="button"
      onClick={() => setLang(lang === "ar" ? "en" : "ar")}
      aria-label={t("lang.toggleLabel")}
      title={t("lang.toggleLabel")}
      className={`inline-flex items-center justify-center gap-1 rounded-xl text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${className}`}
    >
      <Languages aria-hidden="true" className="size-5" />
      <span lang={lang === "ar" ? "en" : "ar"}>{t("lang.toggle")}</span>
    </button>
  );
}

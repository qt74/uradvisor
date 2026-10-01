import { LanguageToggle } from "@/components/LanguageToggle";
import { ThemeToggle } from "@/components/ThemeToggle";

/**
 * Floating control dock: language + theme switches pinned to the
 * bottom-left corner (bottom-right in RTL), mirroring the floating
 * chat button on the opposite corner.
 */
export function FloatingToggles() {
  return (
    <div
      dir="ltr"
      className="z-[60] mx-5 mb-6 flex gap-2 rtl:flex-row-reverse lg:fixed lg:bottom-5 lg:left-5 lg:m-0 lg:flex-col lg:rtl:left-auto lg:rtl:right-5"
    >
      <LanguageToggle className="h-12 min-w-24 px-3 rounded-xl border border-border bg-card text-card-foreground shadow-lg backdrop-blur transition-transform hover:scale-105 lg:rounded-full" />
      <ThemeToggle className="h-12 min-w-24 px-3 rounded-xl border border-border bg-card text-card-foreground shadow-lg backdrop-blur transition-transform hover:scale-105 lg:rounded-full" />
    </div>
  );
}

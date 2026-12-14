import { Languages } from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage.tsx";

export function LanguageToggle() {
  const { lang, toggleLang } = useLanguage();

  return (
    <button
      type="button"
      onClick={toggleLang}
      aria-label={lang === "en" ? "Switch to Odia" : "Switch to English"}
      className="inline-flex items-center gap-1 sm:gap-1.5 rounded-full border border-ivory-border bg-ivory-card px-2 sm:px-3 py-1.5 text-xs font-semibold text-charcoal hover:border-forest/40 hover:bg-forest-soft/60 transition-colors cursor-pointer shrink-0"
    >
      <Languages className="h-3.5 w-3.5 text-forest shrink-0" />
      <span className="sm:hidden">{lang === "en" ? "ଓଡ଼ିଆ" : "EN"}</span>
      <span className="hidden sm:inline">{lang === "en" ? "ଓଡ଼ିଆ" : "English"}</span>
    </button>
  );
}

import { Moon, Sun } from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { useTheme } from "../../hooks/useTheme.tsx";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? t.common.lightMode : t.common.darkMode}
      title={isDark ? t.common.lightMode : t.common.darkMode}
      className="inline-flex items-center justify-center rounded-full border border-ivory-border bg-ivory-card p-1.5 text-charcoal hover:border-forest/40 hover:bg-forest-soft/60 transition-colors cursor-pointer"
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-saffron" />
      ) : (
        <Moon className="h-4 w-4 text-forest" />
      )}
    </button>
  );
}

import { NavLink } from "react-router-dom";
import {
  Bell,
  CalendarDays,
  CloudSun,
  Compass,
  Home,
  Newspaper,
  Sparkles,
} from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { DistrictDropdown } from "../common/DistrictDropdown.tsx";
import { LanguageToggle } from "../common/LanguageToggle.tsx";
import { ThemeToggle } from "../common/ThemeToggle.tsx";

interface NavbarProps {
  onOpenNotifications: () => void;
}

export function Navbar({ onOpenNotifications }: NavbarProps) {
  const { t } = useLanguage();

  const links = [
    { to: "/", label: t.nav.home, icon: Home, end: true },
    { to: "/calendar", label: t.nav.calendar, icon: CalendarDays },
    { to: "/festivals", label: t.nav.festivals, icon: Sparkles },
    { to: "/news", label: t.nav.news, icon: Newspaper },
    { to: "/weather", label: t.nav.weather, icon: CloudSun },
    { to: "/utilities", label: t.nav.utilities, icon: Compass },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-ivory-border bg-ivory/95 backdrop-blur-sm">
      <div className="mx-auto max-w-6xl px-4 h-16 flex items-center justify-between gap-2">
        <NavLink to="/" className="flex items-center gap-2.5 shrink-0">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-forest text-white font-display font-bold text-lg shadow-xs">
            ଓ
          </span>
          <div className="leading-tight">
            <div className="font-display text-lg font-bold text-forest tracking-tight">
              {t.brand.name}
            </div>
            <div className="hidden sm:block text-[11px] text-muted">{t.brand.tagline}</div>
          </div>
        </NavLink>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-forest text-white"
                    : "text-charcoal/80 hover:bg-ivory-muted hover:text-charcoal"
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <DistrictDropdown />
          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label={t.notifications.title}
            title={t.notifications.title}
            className="inline-flex items-center justify-center rounded-full border border-ivory-border bg-ivory-card p-1.5 text-charcoal hover:border-forest/40 hover:bg-forest-soft/60 transition-colors cursor-pointer"
          >
            <Bell className="h-4 w-4 text-terracotta" />
          </button>
          <ThemeToggle />
          <LanguageToggle />
        </div>
      </div>
    </header>
  );
}

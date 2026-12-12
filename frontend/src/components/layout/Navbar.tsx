import { NavLink } from "react-router-dom";
import {
  CalendarDays,
  CloudSun,
  Compass,
  Home,
  MapPin,
  Newspaper,
  Sparkles,
} from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { useLocality } from "../../hooks/useLocality.tsx";
import { LanguageToggle } from "../common/LanguageToggle.tsx";

interface NavbarProps {
  onOpenLocality: () => void;
}

export function Navbar({ onOpenLocality }: NavbarProps) {
  const { t, pick } = useLanguage();
  const { district } = useLocality();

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
      <div className="mx-auto max-w-6xl px-4 h-16 flex items-center justify-between gap-3">
        <NavLink to="/" className="flex items-center gap-2.5 shrink-0">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-forest text-ivory font-display font-bold text-lg shadow-xs">
            ଓ
          </span>
          <div className="leading-tight">
            <div className="font-display text-lg font-bold text-forest tracking-tight">
              {t.brand.name}
            </div>
            <div className="hidden sm:block text-[11px] text-muted">{t.brand.tagline}</div>
          </div>
        </NavLink>

        <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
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

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenLocality}
            className="inline-flex items-center gap-1.5 rounded-full border border-ivory-border bg-ivory-card px-3 py-1.5 text-xs font-medium text-charcoal hover:border-terracotta/40 transition-colors cursor-pointer"
          >
            <MapPin className="h-3.5 w-3.5 text-terracotta" />
            <span className="max-w-[96px] truncate">{pick(district.name)}</span>
          </button>
          <LanguageToggle />
        </div>
      </div>
    </header>
  );
}

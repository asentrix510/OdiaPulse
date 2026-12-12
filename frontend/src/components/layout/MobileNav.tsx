import { NavLink } from "react-router-dom";
import { CalendarDays, CloudSun, Compass, Home, Newspaper, Sparkles } from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage.tsx";

export function MobileNav() {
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
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-ivory-border bg-ivory-card/95 backdrop-blur-sm"
      aria-label="Mobile navigation"
    >
      <div className="grid grid-cols-6">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-2 px-1 text-[10px] font-medium transition-colors ${
                isActive ? "text-forest" : "text-muted"
              }`
            }
          >
            <Icon className="h-4 w-4 mb-0.5" />
            <span className="truncate max-w-full">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

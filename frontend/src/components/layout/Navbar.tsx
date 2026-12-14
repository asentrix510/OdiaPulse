import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Bell,
  Calendar,
  Compass,
  Flame,
  Home,
  Newspaper,
  Sun,
} from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { useTheme } from "../../hooks/useTheme.tsx";
import { DistrictDropdown } from "../common/DistrictDropdown.tsx";
import { LanguageToggle } from "../common/LanguageToggle.tsx";
import { ThemeToggle } from "../common/ThemeToggle.tsx";
import RubberSegment, { type RubberSegmentItem } from "../ui/RubberSegment.tsx";

interface NavbarProps {
  onOpenNotifications: () => void;
}

const ROUTE_PATHS = [
  "/",
  "/calendar",
  "/festivals",
  "/news",
  "/weather",
  "/utilities",
] as const;

function resolveActivePath(pathname: string): string {
  if (pathname === "/") return "/";
  const matched = ROUTE_PATHS.find(
    (route) => route !== "/" && (pathname === route || pathname.startsWith(`${route}/`))
  );
  return matched ?? "/";
}

export function Navbar({ onOpenNotifications }: NavbarProps) {
  const { lang, t } = useLanguage();
  const { theme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const activePath = resolveActivePath(location.pathname);

  const items: RubberSegmentItem[] = [
    {
      value: "/",
      label: t.nav.home,
      icon: <Home className="h-4 w-4 shrink-0" />,
    },
    {
      value: "/calendar",
      label: t.nav.calendar,
      icon: <Calendar className="h-4 w-4 shrink-0" />,
    },
    {
      value: "/festivals",
      label: t.nav.festivals,
      icon: <Flame className="h-4 w-4 shrink-0" />,
    },
    {
      value: "/news",
      label: t.nav.news,
      icon: <Newspaper className="h-4 w-4 shrink-0" />,
    },
    {
      value: "/weather",
      label: t.nav.weather,
      icon: <Sun className="h-4 w-4 shrink-0" />,
    },
    {
      value: "/utilities",
      label: t.nav.utilities,
      icon: <Compass className="h-4 w-4 shrink-0" />,
    },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-ivory-border bg-ivory/95 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-2.5 sm:px-4 h-16 flex items-center justify-between gap-2">
        <NavLink to="/" className="flex items-center gap-1.5 sm:gap-2.5 shrink-0 min-w-0">
          <span className="inline-flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-forest text-white font-display font-bold text-base sm:text-lg shadow-xs">
            ଓ
          </span>
          <div className="leading-tight min-w-0">
            <div className="font-display text-base sm:text-lg font-bold text-forest tracking-tight truncate">
              {t.brand.name}
            </div>
            <div className="hidden sm:block lg:hidden text-[11px] text-muted truncate">{t.brand.tagline}</div>
          </div>
        </NavLink>

        <nav className="hidden lg:flex flex-1 min-w-0 justify-center px-1" aria-label="Main navigation">
          <div className="no-scrollbar max-w-full overflow-x-auto flex items-center">
            <RubberSegment
              key={lang}
              items={items}
              value={activePath}
              onChange={(nextRoute) => {
                if (nextRoute !== location.pathname) {
                  navigate(nextRoute);
                }
              }}
              trackColor="transparent"
              thumbColor="var(--color-forest)"
              textColor="var(--color-charcoal)"
              activeTextColor={theme === "dark" ? "#0B1933" : "#ffffff"}
              size="md"
              paddingX={9}
              radius={18}
              inset={3}
              equalSlots={false}
              stretch={100}
              squash={3}
              speed={1}
              glide={75}
              draggable
              className="shrink-0 [&>button]:text-xs xl:[&>button]:text-[13px] [&>div>span]:text-xs xl:[&>div>span]:text-[13px]"
              aria-label="Main navigation links"
            />
          </div>
        </nav>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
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

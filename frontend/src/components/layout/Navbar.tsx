import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Bell,
  Briefcase,
  Calendar,
  Compass,
  Flame,
  Home,
  Newspaper,
  Sun,
} from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { BrandMark } from "../common/BrandMark.tsx";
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
  "/jobs",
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
      value: "/jobs",
      label: t.nav.jobs,
      icon: <Briefcase className="h-4 w-4 shrink-0" />,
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
    <header className="sticky top-0 z-40 bg-ivory/95 backdrop-blur-sm">
      {/* Editorial Masthead Row */}
      <div className="border-b border-ivory-border">
        <div className="mx-auto max-w-7xl px-3 sm:px-6 h-16 lg:h-[80px] flex items-center justify-between gap-3">
          <div className="flex items-center gap-4 min-w-0">
            <NavLink
              to="/"
              className="group flex items-center gap-2.5 sm:gap-3 shrink-0 min-w-0"
              aria-label="OdiaPulse Home"
            >
              <BrandMark className="h-9 w-9 sm:h-10 sm:w-10 lg:h-11 lg:w-11" />
              <div className="flex flex-col leading-none min-w-0">
                <div className="flex items-baseline gap-1 min-w-0">
                  <span className="font-display text-xl sm:text-2xl lg:text-[28px] font-extrabold text-charcoal tracking-[-0.04em] leading-none truncate group-hover:text-[#B91C1C] dark:group-hover:text-[#F87171] transition-colors">
                    {t.brand.name}
                  </span>
                  <span
                    aria-hidden="true"
                    className="inline-block h-2 w-2 lg:h-2.5 lg:w-2.5 bg-[#B91C1C] shrink-0 translate-y-[-1px]"
                  />
                </div>
                <span className="mt-1 font-odia text-[10px] sm:text-[11px] font-semibold tracking-[0.06em] text-[#B91C1C] dark:text-[#F87171] leading-none truncate">
                  {lang === "en" ? "ଓଡ଼ିଆ ପଲ୍ସ" : "ODIAPULSE"}
                </span>
              </div>
            </NavLink>

            <div className="hidden lg:block h-10 w-px bg-ivory-border shrink-0" aria-hidden="true" />
            <p className="hidden lg:block max-w-[230px] font-mono text-[10px] leading-[1.4] uppercase tracking-[0.12em] text-muted">
              {t.brand.tagline}
            </p>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <DistrictDropdown />
            <button
              type="button"
              onClick={onOpenNotifications}
              aria-label={t.notifications.title}
              title={t.notifications.title}
              className="inline-flex h-9 w-9 items-center justify-center border border-ivory-border bg-ivory-card text-charcoal hover:border-charcoal transition-colors cursor-pointer"
            >
              <Bell className="h-4 w-4 text-[#B91C1C] dark:text-[#F87171]" />
            </button>
            <ThemeToggle />
            <LanguageToggle />
          </div>
        </div>
      </div>

      {/* Hairline-Ruled Editorial Section Nav Strip (Desktop) */}
      <nav
        className="hidden lg:block border-b editorial-rule bg-ivory"
        aria-label="Main navigation"
      >
        <div className="mx-auto max-w-7xl px-6 h-11 flex items-center justify-between">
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
              thumbColor="#B91C1C"
              textColor="var(--color-charcoal)"
              activeTextColor="#FFFFFF"
              size="md"
              paddingX={12}
              radius={0}
              inset={2}
              equalSlots={false}
              stretch={0}
              squash={0}
              speed={1.2}
              glide={60}
              draggable={false}
              className="shrink-0 [&>button]:text-[11px] [&>button]:font-bold [&>button]:uppercase [&>button]:tracking-[0.08em] [&>div>span]:text-[11px] [&>div>span]:font-bold [&>div>span]:uppercase [&>div>span]:tracking-[0.08em]"
              aria-label="Main navigation links"
            />
          </div>
        </div>
      </nav>
    </header>
  );
}

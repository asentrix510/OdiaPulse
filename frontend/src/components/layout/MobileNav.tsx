import {
  Briefcase,
  Calendar,
  Compass,
  Flame,
  Home,
  Newspaper,
  Sun,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import JellyRadio, { type JellyRadioItem } from "../ui/JellyRadio.tsx";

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

export function MobileNav() {
  const { t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const activeValue = resolveActivePath(location.pathname);

  const items: JellyRadioItem[] = [
    {
      value: "/",
      ariaLabel: t.nav.home,
      tooltip: t.nav.home,
      icon: <Home className="h-[18px] w-[18px]" strokeWidth={1.9} />,
    },
    {
      value: "/calendar",
      ariaLabel: t.nav.calendar,
      tooltip: t.nav.calendar,
      icon: <Calendar className="h-[18px] w-[18px]" strokeWidth={1.9} />,
    },
    {
      value: "/festivals",
      ariaLabel: t.nav.festivals,
      tooltip: t.nav.festivals,
      icon: <Flame className="h-[18px] w-[18px]" strokeWidth={1.9} />,
    },
    {
      value: "/news",
      ariaLabel: t.nav.news,
      tooltip: t.nav.news,
      icon: <Newspaper className="h-[18px] w-[18px]" strokeWidth={1.9} />,
    },
    {
      value: "/jobs",
      ariaLabel: t.nav.jobs,
      tooltip: t.nav.jobs,
      icon: <Briefcase className="h-[18px] w-[18px]" strokeWidth={1.9} />,
    },
    {
      value: "/weather",
      ariaLabel: t.nav.weather,
      tooltip: t.nav.weather,
      icon: <Sun className="h-[18px] w-[18px]" strokeWidth={1.9} />,
    },
    {
      value: "/utilities",
      ariaLabel: t.nav.utilities,
      tooltip: t.nav.utilities,
      icon: <Compass className="h-[18px] w-[18px]" strokeWidth={1.9} />,
    },
  ];

  return (
    <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 flex justify-center px-2 sm:px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pointer-events-none">
      <nav
        aria-label="Mobile navigation"
        data-theme="dark"
        className="pointer-events-auto w-auto max-w-full rounded-full bg-[#161618] border border-white/15 ring-1 ring-black/15 shadow-xl shadow-black/40 p-1"
      >
        <div className="flex items-center justify-center">
          <JellyRadio
            items={items}
            value={activeValue}
            onChange={(nextRoute) => {
              if (nextRoute !== location.pathname) {
                navigate(nextRoute);
              }
            }}
            chipColor="#232429"
            activeColor="#ffffff"
            textColor="#9ca3af"
            activeTextColor="#0F172A"
            size="md"
            gap={3}
            radius={18}
            swell={0.14}
            barge={3}
            shrink={0.04}
            jelly={1}
            bounce={0.25}
            stagger={22}
            stiffness={580}
            ariaLabel="Mobile navigation tabs"
            className="mx-auto shrink-0"
          />
        </div>
      </nav>
    </div>
  );
}

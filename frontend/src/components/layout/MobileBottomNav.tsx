import { type KeyboardEvent, useRef } from "react";
import { NavLink } from "react-router-dom";
import {
  BarChart3,
  History,
  Home,
  type LucideIcon,
  Search,
  User,
} from "lucide-react";

export interface MobileNavItem {
  id: string;
  label: string;
  to: string;
  icon: LucideIcon;
  end?: boolean;
  ariaLabel?: string;
}

export type MobileNavTheme = "dark" | "light" | "dark-pill";

export interface MobileNavThemeTokens {
  container: string;
  inactiveItem: string;
  activeItem: string;
  iconWrapperBase: string;
  inactiveIconWrapper: string;
  activeIconWrapper: string;
  focusRing: string;
}

export const MOBILE_NAV_THEME_STYLES: Record<MobileNavTheme, MobileNavThemeTokens> = {
  dark: {
    container:
      "bg-[#161618] border border-white/15 ring-1 ring-black/15 shadow-xl shadow-black/40 text-[#9CA3AF]",
    inactiveItem: "text-[#9CA3AF] hover:text-white",
    activeItem: "text-white font-semibold",
    iconWrapperBase:
      "flex h-9 w-9 items-center justify-center rounded-full transition-all duration-150",
    inactiveIconWrapper: "bg-transparent",
    activeIconWrapper: "bg-white text-[#161618] shadow-sm",
    focusRing: "focus-visible:ring-white focus-visible:ring-offset-[#161618]",
  },
  light: {
    container:
      "bg-white border border-zinc-200/90 shadow-lg shadow-zinc-900/10 text-zinc-600",
    inactiveItem: "text-zinc-600 hover:text-zinc-950",
    activeItem: "text-blue-600 font-semibold",
    iconWrapperBase:
      "flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-150",
    inactiveIconWrapper: "bg-transparent",
    activeIconWrapper: "bg-transparent text-blue-600",
    focusRing: "focus-visible:ring-blue-600 focus-visible:ring-offset-white",
  },
  "dark-pill": {
    container:
      "bg-[#161618] border border-white/10 shadow-xl shadow-black/30 text-[#9CA3AF]",
    inactiveItem: "text-[#9CA3AF] hover:text-white",
    activeItem:
      "bg-blue-500/15 text-blue-400 font-semibold ring-1 ring-inset ring-blue-400/20",
    iconWrapperBase:
      "flex h-8 w-8 items-center justify-center rounded-full transition-colors duration-150",
    inactiveIconWrapper: "bg-transparent",
    activeIconWrapper: "bg-transparent text-blue-400",
    focusRing: "focus-visible:ring-blue-400 focus-visible:ring-offset-[#161618]",
  },
};

export const DEFAULT_MOBILE_NAV_ITEMS: MobileNavItem[] = [
  { id: "home", label: "Home", to: "/", icon: Home, end: true },
  { id: "search", label: "Search", to: "/search", icon: Search },
  { id: "analytics", label: "Analytics", to: "/analytics", icon: BarChart3 },
  { id: "history", label: "History", to: "/history", icon: History },
  { id: "profile", label: "Profile", to: "/profile", icon: User },
];

export interface MobileBottomNavProps {
  /** Menu items to render; supports 5 defaults or 20+ horizontally scrollable items. */
  items?: MobileNavItem[];
  /** Visual treatment: dark (white circle), light (blue icon+label), or dark-pill (blue pill). */
  theme?: MobileNavTheme;
  /** Controlled active item ID. When omitted with no onItemSelect, uses React Router active matching. */
  activeId?: string;
  /** Controlled selection handler for interactive previews or custom routing without page reload. */
  onItemSelect?: (item: MobileNavItem) => void;
  /** Accessible label for the landmark <nav> element. */
  ariaLabel?: string;
  /** Dock the bar to the bottom of the viewport with safe-area bottom inset. */
  fixed?: boolean;
  /** Show top border-radius dock styling when full-bleed or centered pill bar. */
  variant?: "floating" | "docked";
  /** Optional wrapper class name for easy customization. */
  className?: string;
}

const BASE_ITEM_CLASS =
  "group relative flex shrink-0 flex-col items-center justify-center gap-0.5 rounded-full min-h-[48px] min-w-[64px] px-3 py-1.5 text-[11px] leading-tight transition-colors duration-150 snap-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2";

/**
 * Reusable, responsive mobile bottom navigation bar supporting 3 visual themes,
 * 20+ horizontally scrollable menu items, safe-area insets, and full keyboard navigation.
 */
export function MobileBottomNav({
  items = DEFAULT_MOBILE_NAV_ITEMS,
  theme = "dark",
  activeId,
  onItemSelect,
  ariaLabel = "Mobile navigation",
  fixed = false,
  variant = "floating",
  className = "",
}: MobileBottomNavProps) {
  const itemRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const tokens = MOBILE_NAV_THEME_STYLES[theme];
  const isControlled = activeId !== undefined || onItemSelect !== undefined;
  const hasManyItems = items.length > 6;

  function handleKeyDown(event: KeyboardEvent<HTMLAnchorElement>, index: number) {
    if (items.length === 0) return;

    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % items.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + items.length) % items.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = items.length - 1;
    }

    if (nextIndex === null) return;
    event.preventDefault();
    const target = itemRefs.current[nextIndex];
    if (target) {
      target.focus();
      target.scrollIntoView?.({
        inline: "nearest",
        block: "nearest",
        behavior: "smooth",
      });
    }
  }

  const outerWrapperClass = fixed
    ? variant === "floating"
      ? "fixed bottom-0 inset-x-0 z-40 flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pointer-events-none"
      : "fixed bottom-0 inset-x-0 z-40 flex justify-center pointer-events-none"
    : "w-full flex justify-center";

  const navSurfaceClass =
    variant === "docked"
      ? `pointer-events-auto w-full rounded-none px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] ${tokens.container} border-x-0 border-b-0`
      : `pointer-events-auto w-full ${
          hasManyItems ? "max-w-2xl" : "max-w-lg"
        } rounded-3xl px-2 py-1.5 ${
          fixed ? "" : "pb-[max(0.375rem,env(safe-area-inset-bottom))]"
        } ${tokens.container}`;

  return (
    <div className={`${outerWrapperClass} ${className}`.trim()}>
      <nav
        aria-label={ariaLabel}
        data-theme={theme}
        className={navSurfaceClass}
      >
        <div className="no-scrollbar w-full overflow-x-auto scroll-smooth snap-x snap-proximity">
          <ul
            role="list"
            className={`flex w-max min-w-full flex-nowrap items-center gap-1 px-0.5 ${
              hasManyItems ? "justify-start" : "justify-evenly"
            }`}
          >
            {items.map((item, index) => {
              const Icon = item.icon;
              const label = item.label;

              if (isControlled) {
                const isActive = item.id === activeId;
                return (
                  <li key={item.id} className="shrink-0">
                    <a
                      ref={(el) => {
                        itemRefs.current[index] = el;
                      }}
                      href={item.to}
                      aria-label={item.ariaLabel ?? label}
                      aria-current={isActive ? "page" : undefined}
                      onClick={(event) => {
                        if (onItemSelect) {
                          event.preventDefault();
                          onItemSelect(item);
                        }
                      }}
                      onKeyDown={(event) => handleKeyDown(event, index)}
                      className={`${BASE_ITEM_CLASS} ${tokens.focusRing} ${
                        isActive ? tokens.activeItem : tokens.inactiveItem
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`${tokens.iconWrapperBase} ${
                          isActive
                            ? tokens.activeIconWrapper
                            : tokens.inactiveIconWrapper
                        }`}
                      >
                        <Icon className="h-5 w-5" strokeWidth={1.75} />
                      </span>
                      <span className="whitespace-nowrap tracking-[0.01em]">
                        {label}
                      </span>
                    </a>
                  </li>
                );
              }

              return (
                <li key={item.id} className="shrink-0">
                  <NavLink
                    ref={(el) => {
                      itemRefs.current[index] = el;
                    }}
                    to={item.to}
                    end={item.end}
                    aria-label={item.ariaLabel ?? label}
                    onKeyDown={(event) => handleKeyDown(event, index)}
                    className={({ isActive }) =>
                      `${BASE_ITEM_CLASS} ${tokens.focusRing} ${
                        isActive ? tokens.activeItem : tokens.inactiveItem
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span
                          aria-hidden="true"
                          className={`${tokens.iconWrapperBase} ${
                            isActive
                              ? tokens.activeIconWrapper
                              : tokens.inactiveIconWrapper
                          }`}
                        >
                          <Icon className="h-5 w-5" strokeWidth={1.75} />
                        </span>
                        <span className="whitespace-nowrap tracking-[0.01em]">
                          {label}
                        </span>
                      </>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    </div>
  );
}

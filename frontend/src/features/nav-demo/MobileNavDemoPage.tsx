import { useState } from "react";
import {
  Award,
  Bell,
  Bookmark,
  Calendar,
  Compass,
  FileText,
  Flame,
  Globe,
  Heart,
  HelpCircle,
  Layers,
  MapPin,
  Newspaper,
  Radio,
  Settings,
  Share2,
  Shield,
  Sun,
  Tv,
  Zap,
} from "lucide-react";
import {
  DEFAULT_MOBILE_NAV_ITEMS,
  MobileBottomNav,
  type MobileNavItem,
  type MobileNavTheme,
} from "../../components/layout/MobileBottomNav.tsx";
import { Card } from "../../components/ui/Card.tsx";

export const EXTENDED_MOBILE_NAV_ITEMS: MobileNavItem[] = [
  ...DEFAULT_MOBILE_NAV_ITEMS,
  { id: "discover", label: "Discover", to: "/discover", icon: Compass },
  { id: "calendar", label: "Calendar", to: "/calendar", icon: Calendar },
  { id: "festivals", label: "Festivals", to: "/festivals", icon: Flame },
  { id: "news", label: "News", to: "/news", icon: Newspaper },
  { id: "weather", label: "Weather", to: "/weather", icon: Sun },
  { id: "alerts", label: "Alerts", to: "/alerts", icon: Bell },
  { id: "saved", label: "Saved", to: "/saved", icon: Bookmark },
  { id: "districts", label: "Districts", to: "/districts", icon: MapPin },
  { id: "favorites", label: "Favorites", to: "/favorites", icon: Heart },
  { id: "streams", label: "Live", to: "/live", icon: Radio },
  { id: "channels", label: "Media", to: "/media", icon: Tv },
  { id: "collections", label: "Topics", to: "/topics", icon: Layers },
  { id: "docs", label: "Guides", to: "/guides", icon: FileText },
  { id: "badges", label: "Rewards", to: "/rewards", icon: Award },
  { id: "globe", label: "Explore", to: "/explore", icon: Globe },
  { id: "share", label: "Share", to: "/share", icon: Share2 },
  { id: "quick", label: "Actions", to: "/actions", icon: Zap },
  { id: "privacy", label: "Privacy", to: "/privacy", icon: Shield },
  { id: "help", label: "Support", to: "/support", icon: HelpCircle },
  { id: "settings", label: "Settings", to: "/settings", icon: Settings },
];

interface ThemeMeta {
  id: MobileNavTheme;
  title: string;
  description: string;
  backdropClass: string;
}

const THEME_PREVIEWS: ThemeMeta[] = [
  {
    id: "dark",
    title: "Dark",
    description:
      "Charcoal background, muted inactive icons & labels, bright white circular active indicator.",
    backdropClass: "bg-zinc-900/90 border-zinc-800",
  },
  {
    id: "light",
    title: "Light",
    description:
      "Crisp white background, dark gray inactive items, blue active icon and label.",
    backdropClass: "bg-zinc-100 border-zinc-200",
  },
  {
    id: "dark-pill",
    title: "Dark with active pill",
    description:
      "Charcoal background, muted inactive items, blue icon & label inside a rounded blue-tinted pill.",
    backdropClass: "bg-zinc-900/90 border-zinc-800",
  },
];

export function MobileNavDemoPage() {
  const [activeId, setActiveId] = useState<string>("home");
  const [useExtendedItems, setUseExtendedItems] = useState<boolean>(false);
  const [narrowPreview, setNarrowPreview] = useState<boolean>(false);

  const items = useExtendedItems
    ? EXTENDED_MOBILE_NAV_ITEMS
    : DEFAULT_MOBILE_NAV_ITEMS;

  const activeItem =
    items.find((item) => item.id === activeId) ?? DEFAULT_MOBILE_NAV_ITEMS[0];

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-charcoal">
          Mobile Bottom Navigation Bar
        </h1>
        <p className="text-sm text-muted max-w-2xl">
          Preview all three themes level and centered in the layout, switch the
          active item by clicking or using Tab / ArrowLeft / ArrowRight / Home /
          End keys, and test 25-item horizontal scrolling on narrow viewports.
        </p>
      </div>

      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setUseExtendedItems(false)}
            aria-pressed={!useExtendedItems}
            className={`min-h-[44px] rounded-full px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
              !useExtendedItems
                ? "bg-forest text-white"
                : "bg-ivory-muted text-charcoal hover:bg-ivory-border/60"
            }`}
          >
            Default 5 Items
          </button>
          <button
            type="button"
            onClick={() => setUseExtendedItems(true)}
            aria-pressed={useExtendedItems}
            className={`min-h-[44px] rounded-full px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
              useExtendedItems
                ? "bg-forest text-white"
                : "bg-ivory-muted text-charcoal hover:bg-ivory-border/60"
            }`}
          >
            25 Menu Items (Scrollable)
          </button>
          <button
            type="button"
            onClick={() => setNarrowPreview((prev) => !prev)}
            aria-pressed={narrowPreview}
            className={`min-h-[44px] rounded-full px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
              narrowPreview
                ? "bg-terracotta text-white"
                : "bg-ivory-muted text-charcoal hover:bg-ivory-border/60"
            }`}
          >
            {narrowPreview ? "Mobile Frame (360px)" : "Simulate Mobile Width"}
          </button>
        </div>

        <div className="text-xs sm:text-sm text-muted">
          Active:{" "}
          <span className="font-semibold text-charcoal">{activeItem.label}</span>{" "}
          (<code className="text-xs">{activeItem.to}</code>) •{" "}
          <span>{items.length} items</span>
        </div>
      </Card>

      <div className="space-y-5">
        {THEME_PREVIEWS.map((preview) => (
          <Card key={preview.id} className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
              <h2 className="font-display text-lg font-semibold text-charcoal">
                {preview.title}
              </h2>
              <p className="text-xs text-muted">{preview.description}</p>
            </div>

            <div
              className={`rounded-2xl border p-4 sm:p-6 flex justify-center overflow-hidden ${preview.backdropClass}`}
            >
              <div
                className={`w-full transition-all duration-200 ${
                  narrowPreview ? "max-w-[328px]" : "max-w-full"
                }`}
              >
                <MobileBottomNav
                  items={items}
                  theme={preview.id}
                  activeId={activeId}
                  onItemSelect={(item) => setActiveId(item.id)}
                  ariaLabel={`${preview.title} mobile navigation preview`}
                />
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

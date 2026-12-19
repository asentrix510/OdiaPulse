import {
  useRef,
  useEffect,
  useState,
  useCallback,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { gsap } from "gsap";
import { ExternalLink, MapPin } from "lucide-react";

export interface AccordionGalleryItem {
  image?: string | null;
  label?: string;
  subtitle?: string;
  badge?: string | number;
  link?: string;
  alt?: string;
}

export interface AccordionGalleryProps {
  items: AccordionGalleryItem[];
  defaultIndex?: number;
  accentColor?: string;
  overlayColor?: string;
  textColor?: string;
  height?: number;
  mobileHeight?: number;
  gap?: number;
  radius?: number;
  expandRatio?: number;
  mobileExpandRatio?: number;
  orientation?: "horizontal" | "vertical";
  duration?: number;
  ease?: string;
  parallax?: number;
  tilt?: number;
  stagger?: number;
  trigger?: "hover" | "click";
  showLabels?: boolean;
  grayscale?: boolean;
  className?: string;
  ariaLabel?: string;
}

const AccordionGallery = ({
  items,
  defaultIndex = 2,
  accentColor = "#ffffff",
  overlayColor = "#060010",
  textColor = "#ffffff",
  height = 340,
  mobileHeight,
  gap = 10,
  radius = 16,
  expandRatio = 0.5,
  mobileExpandRatio,
  orientation = "horizontal",
  duration = 0.6,
  ease = "power3.out",
  parallax = 0.5,
  tilt = 8,
  stagger = 0.06,
  trigger = "hover",
  showLabels = true,
  grayscale = true,
  className = "",
  ariaLabel = "Image accordion gallery",
}: AccordionGalleryProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<(HTMLElement | null)[]>([]);
  const mediaRefs = useRef<(HTMLElement | null)[]>([]);
  const barRefs = useRef<(HTMLElement | null)[]>([]);
  const textRefs = useRef<(HTMLElement | null)[]>([]);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const firstRunRef = useRef(true);
  const mediaSizeRef = useRef(320);

  const count = items.length;
  const clampedDefault = count > 0 ? Math.min(Math.max(defaultIndex, 0), count - 1) : 0;
  const [active, setActive] = useState(clampedDefault);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
    return window.matchMedia("(max-width: 639px)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mql = window.matchMedia("(max-width: 639px)");
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mql.matches);
    mql.addEventListener?.("change", onChange);
    return () => mql.removeEventListener?.("change", onChange);
  }, []);

  // Automatically switch to a real GSAP-animated vertical accordion on mobile screens
  const vertical = orientation === "vertical" || isMobile;
  const activeExpandRatio = isMobile && mobileExpandRatio !== undefined ? mobileExpandRatio : expandRatio;
  const containerHeight = isMobile
    ? mobileHeight ?? Math.max(height, Math.round(count * 52 + 190))
    : orientation === "vertical"
    ? Math.round(height * 1.6)
    : height;

  useEffect(() => {
    setActive(count > 0 ? Math.min(Math.max(defaultIndex, 0), count - 1) : 0);
  }, [count, defaultIndex]);

  const prefersReduced =
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false;

  const overlayBg = `linear-gradient(180deg, transparent 42%, color-mix(in srgb, ${overlayColor} 82%, transparent) 100%), color-mix(in srgb, ${overlayColor} calc(var(--ag-dim, 0.35) * 100%), transparent)`;

  const applyLayout = useCallback(
    (animate: boolean) => {
      const panels = panelRefs.current;
      if (!panels.length || count === 0) return;

      const r = Math.min(Math.max(activeExpandRatio, 0.2), 0.9);
      const grow = count > 1 ? (r * (count - 1)) / (1 - r) : 1;
      const mediaSize = mediaSizeRef.current;

      tlRef.current?.kill();
      const dur = animate && !prefersReduced ? duration : 0;
      const tl = gsap.timeline();

      panels.forEach((panel, i) => {
        if (!panel) return;
        const isActive = i === active;
        const media = mediaRefs.current[i];
        const bar = barRefs.current[i];
        const text = textRefs.current[i];

        const rot = isMobile ? 0 : isActive ? 0 : i < active ? tilt : -tilt;
        const rotProp = vertical ? { rotateX: -rot } : { rotateY: rot };

        tl.to(panel, { flexGrow: isActive ? grow : 1, ...rotProp, duration: dur, ease }, 0);

        if (media) {
          const drift = Math.max(-1.5, Math.min(1.5, active - i));
          const shift = drift * parallax * mediaSize * 0.06;
          const gray = grayscale ? (isActive ? 0 : 1) : 0;
          tl.to(
            media,
            {
              xPercent: -50,
              yPercent: -50,
              x: vertical ? 0 : isActive ? 0 : shift,
              y: vertical ? (isActive ? 0 : shift) : 0,
              "--ag-gray": gray,
              "--ag-dim": isActive ? 0 : 0.35,
              duration: dur,
              ease,
            },
            0
          );
        }

        if (showLabels && bar && text) {
          if (isActive) {
            tl.to(
              [bar, text],
              { opacity: 1, x: 0, duration: dur, ease, stagger: prefersReduced ? 0 : stagger },
              0
            );
          } else {
            tl.to([bar, text], { opacity: 0, x: -14, duration: dur * 0.6, ease }, 0);
          }
        }
      });

      tlRef.current = tl;
    },
    [
      active,
      count,
      activeExpandRatio,
      duration,
      ease,
      vertical,
      isMobile,
      tilt,
      parallax,
      grayscale,
      showLabels,
      stagger,
      prefersReduced,
    ]
  );

  useEffect(() => {
    const el = rootRef.current;
    if (!el || count === 0) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      const total = vertical ? rect.height : rect.width;
      const usable = Math.max(total - gap * (count - 1), 120);
      const size = Math.max(140, usable * Math.min(Math.max(activeExpandRatio, 0.2), 0.9) * 1.22);
      mediaSizeRef.current = size;
      el.style.setProperty("--ag-media-size", `${size}px`);
      applyLayout(!firstRunRef.current);
    };

    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [applyLayout, gap, count, activeExpandRatio, vertical]);

  useEffect(() => {
    applyLayout(!firstRunRef.current);
    firstRunRef.current = false;
  }, [applyLayout]);

  useEffect(
    () => () => {
      tlRef.current?.kill();
    },
    []
  );

  if (count === 0) return null;

  const handleEnter = (i: number) => {
    if (trigger === "hover" && !isMobile) setActive(i);
  };

  const handleClick = (i: number, e: MouseEvent) => {
    if (i !== active) {
      e.preventDefault();
      setActive(i);
    }
  };

  const handleKeyDown = (i: number, e: KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i + 1) % count);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i - 1 + count) % count);
    }
  };

  return (
    <div
      ref={rootRef}
      className={`flex ${vertical ? "flex-col" : "flex-row"} w-full max-w-full ${isMobile ? "" : "[perspective:1400px]"} ${className}`}
      style={{
        gap: `${gap}px`,
        height: `${containerHeight}px`,
      }}
      role="list"
      aria-label={ariaLabel}
    >
      {items.map((item, i) => {
        const isActive = i === active;
        const isExternal = Boolean(item.link && /^https?:\/\//i.test(item.link));
        const showImg = Boolean(item.image && !failedImages[item.image]);
        const Tag = (item.link ? "a" : "div") as "a";

        return (
          <Tag
            key={`${item.label ?? i}-${i}`}
            ref={(el: HTMLElement | null) => {
              panelRefs.current[i] = el;
            }}
            className={`group relative block min-w-0 min-h-0 flex-[1_1_0] cursor-pointer overflow-hidden bg-ivory-muted no-underline outline-none [transform-origin:center] [box-shadow:0_10px_28px_-18px_rgba(15,23,42,0.65)] focus-visible:[box-shadow:0_0_0_2px_var(--ag-accent),0_10px_28px_-18px_rgba(15,23,42,0.65)] ${
              isMobile ? "min-h-[42px]" : "[transform-style:preserve-3d]"
            }`}
            style={
              {
                borderRadius: `${radius}px`,
                "--ag-accent": accentColor,
                willChange: "flex-grow, transform",
              } as CSSProperties
            }
            href={item.link || undefined}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            onClick={(e) => handleClick(i, e)}
            onMouseEnter={() => handleEnter(i)}
            onFocus={() => setActive(i)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            role="listitem"
            tabIndex={0}
            aria-current={isActive ? "true" : undefined}
            aria-label={item.label}
          >
            <span className="absolute inset-0 overflow-hidden [border-radius:inherit]">
              <span
                ref={(el: HTMLElement | null) => {
                  mediaRefs.current[i] = el;
                }}
                className="absolute top-1/2 left-1/2 [filter:grayscale(var(--ag-gray,1))]"
                style={{
                  width: vertical ? "100%" : "var(--ag-media-size, 320px)",
                  height: vertical ? "var(--ag-media-size, 320px)" : "100%",
                  willChange: "transform, filter",
                }}
              >
                {showImg && item.image ? (
                  <img
                    src={item.image}
                    alt={item.alt || item.label || ""}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    onError={() =>
                      setFailedImages((prev) => ({
                        ...prev,
                        [item.image as string]: true,
                      }))
                    }
                    className="block h-full w-full select-none object-cover [-webkit-user-drag:none]"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-forest-soft text-forest">
                    <MapPin className="h-8 w-8" aria-hidden="true" />
                  </div>
                )}
              </span>
              <span
                className="pointer-events-none absolute inset-0"
                style={{ background: overlayBg }}
                aria-hidden="true"
              />
            </span>

            {item.badge !== undefined && (
              <span
                className={`pointer-events-none absolute left-2.5 z-[2] rounded-full bg-black/60 px-2 py-0.5 font-mono text-[10px] font-semibold text-white ${
                  isMobile && !isActive ? "top-1/2 -translate-y-1/2" : "top-2.5"
                }`}
              >
                {item.badge}
              </span>
            )}

            {showLabels && (
              <span
                className="pointer-events-none absolute bottom-4 left-4 right-4 z-[2] flex items-center gap-3"
                aria-hidden="true"
              >
                <span
                  ref={(el: HTMLElement | null) => {
                    barRefs.current[i] = el;
                  }}
                  className="h-[30px] w-[3px] flex-none rounded-[3px] opacity-0"
                  style={{
                    background: accentColor,
                    boxShadow: `0 0 12px color-mix(in srgb, ${accentColor} 60%, transparent)`,
                  }}
                />
                <span
                  ref={(el: HTMLElement | null) => {
                    textRefs.current[i] = el;
                  }}
                  className="min-w-0 flex-1 opacity-0"
                >
                  <span
                    className="block overflow-hidden text-ellipsis whitespace-nowrap text-[clamp(0.95rem,1.25vw,1.2rem)] font-semibold tracking-[0.01em] [text-shadow:0_2px_14px_rgba(0,0,0,0.65)]"
                    style={{ color: textColor }}
                  >
                    {item.label}
                  </span>
                  {item.subtitle && (
                    <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-white/80">
                      <span className="truncate">{item.subtitle}</span>
                      {isExternal && (
                        <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                      )}
                    </span>
                  )}
                </span>
              </span>
            )}
          </Tag>
        );
      })}
    </div>
  );
};

export default AccordionGallery;

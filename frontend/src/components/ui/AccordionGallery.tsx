import {
  useRef,
  useEffect,
  useState,
  useCallback,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
} from "react";
import { gsap } from "gsap";
import { ChevronDown, ExternalLink, MapPin } from "lucide-react";
import { getProxiedMediaUrl } from "../../services/api.ts";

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
  onImageExhausted?: (rawUrl: string) => void;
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
  duration = 0.55,
  ease = "power3.out",
  parallax = 0.5,
  tilt = 8,
  stagger = 0.06,
  trigger = "hover",
  showLabels = true,
  grayscale = true,
  className = "",
  ariaLabel = "Image accordion gallery",
  onImageExhausted,
}: AccordionGalleryProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<(HTMLElement | null)[]>([]);
  const mediaRefs = useRef<(HTMLElement | null)[]>([]);
  const barRefs = useRef<(HTMLElement | null)[]>([]);
  const textRefs = useRef<(HTMLElement | null)[]>([]);
  const compactRefs = useRef<(HTMLElement | null)[]>([]);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const firstRunRef = useRef(true);
  const mediaSizeRef = useRef(320);

  const count = items.length;
  const clampedDefault = count > 0 ? Math.min(Math.max(defaultIndex, 0), count - 1) : 0;
  const [active, setActive] = useState(clampedDefault);
  const activeRef = useRef(active);
  activeRef.current = active;
  const pendingExpandRef = useRef<number | null>(null);

  // Per-URL image fallback stage: undefined/0 (direct) -> 1 (proxy retry) -> 2 (failed placeholder)
  const [imgStage, setImgStage] = useState<Record<string, 0 | 1 | 2>>({});

  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
    return window.matchMedia("(max-width: 639px)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mql = window.matchMedia("(max-width: 639px)");
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mql.matches);
    if (typeof mql.addEventListener === "function") {
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    }
    mql.addListener?.(onChange);
    return () => mql.removeListener?.(onChange);
  }, []);

  // Automatically switch to a real GSAP-animated vertical accordion on mobile screens
  const vertical = orientation === "vertical" || isMobile;
  const activeExpandRatio =
    isMobile && mobileExpandRatio !== undefined ? mobileExpandRatio : expandRatio;
  const containerHeight = isMobile
    ? mobileHeight ?? Math.max(height, Math.round(count * 48 + 220))
    : orientation === "vertical"
    ? Math.round(height * 1.6)
    : height;

  useEffect(() => {
    setActive(count > 0 ? Math.min(Math.max(defaultIndex, 0), count - 1) : 0);
  }, [count, defaultIndex]);

  // Clear stale 3D rotation when switching between horizontal (desktop) and vertical (mobile)
  useEffect(() => {
    panelRefs.current.forEach((panel) => {
      if (panel) gsap.set(panel, { clearProps: "rotateX,rotateY" });
    });
  }, [vertical]);

  const overlayBg = `linear-gradient(180deg, transparent 38%, color-mix(in srgb, ${overlayColor} 84%, transparent) 100%), color-mix(in srgb, ${overlayColor} calc(var(--ag-dim, 0.35) * 100%), transparent)`;

  const applyLayout = useCallback(
    (animate: boolean) => {
      const panels = panelRefs.current;
      if (!panels.length || count === 0) return;

      const prefersReduced =
        typeof window !== "undefined" && typeof window.matchMedia === "function"
          ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
          : false;

      const r = Math.min(Math.max(activeExpandRatio, 0.2), 0.9);
      const grow = count > 1 ? (r * (count - 1)) / (1 - r) : 1;
      const mediaSize = mediaSizeRef.current;

      tlRef.current?.kill();
      const dur = animate && !prefersReduced ? duration : 0;
      const tl = gsap.timeline({ defaults: { overwrite: "auto" } });

      panels.forEach((panel, i) => {
        if (!panel) return;
        const isActive = i === active;
        const media = mediaRefs.current[i];
        const bar = barRefs.current[i];
        const text = textRefs.current[i];
        const compact = compactRefs.current[i];

        const rot = isMobile ? 0 : isActive ? 0 : i < active ? tilt : -tilt;
        const rotProp = isMobile ? {} : vertical ? { rotateX: -rot } : { rotateY: rot };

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
              scale: isActive ? 1 : 1.06,
              "--ag-gray": gray,
              "--ag-dim": isActive ? 0 : isMobile ? 0.5 : 0.35,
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
            tl.to([bar, text], { opacity: 0, x: -14, duration: dur * 0.55, ease }, 0);
          }
        }

        if (compact) {
          tl.to(
            compact,
            {
              opacity: isActive ? 0 : 1,
              y: isActive ? -6 : 0,
              duration: dur * 0.55,
              ease,
            },
            0
          );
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
    ]
  );

  useEffect(() => {
    const el = rootRef.current;
    if (!el || count === 0) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      const total = vertical ? rect.height : rect.width;
      const usable = Math.max(total - gap * (count - 1), 120);
      const size = Math.max(
        isMobile ? 220 : 140,
        usable * Math.min(Math.max(activeExpandRatio, 0.2), 0.9) * 1.22
      );
      mediaSizeRef.current = size;
      el.style.setProperty("--ag-media-size", `${size}px`);
      applyLayout(!firstRunRef.current);
    };

    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [applyLayout, gap, count, activeExpandRatio, vertical, isMobile]);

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

  const handlePointerDown = (i: number) => {
    // Remember if the tapped panel was collapsed so touch focus can never pre-empt expand
    pendingExpandRef.current = i !== activeRef.current ? i : null;
  };

  const handleFocus = (i: number, e: FocusEvent<HTMLElement>) => {
    let isKeyboardFocus = false;
    try {
      isKeyboardFocus = e.currentTarget.matches(":focus-visible");
    } catch {
      isKeyboardFocus = false;
    }
    if (isKeyboardFocus) {
      setActive(i);
    }
  };

  const handleClick = (i: number) => {
    pendingExpandRef.current = null;
    if (i !== activeRef.current) {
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

  const handleImgError = (rawUrl: string) => {
    setImgStage((prev) => {
      const currentStage = prev[rawUrl] ?? 0;
      if (currentStage === 0) {
        const proxied = getProxiedMediaUrl(rawUrl);
        if (proxied && proxied !== rawUrl) {
          return { ...prev, [rawUrl]: 1 };
        }
      }
      onImageExhausted?.(rawUrl);
      return { ...prev, [rawUrl]: 2 };
    });
  };

  return (
    <div
      ref={rootRef}
      className={`flex ${vertical ? "flex-col" : "flex-row"} w-full max-w-full ${
        isMobile ? "" : "[perspective:1400px]"
      } ${className}`}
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
        const rawUrl = item.image ?? "";
        const stage = rawUrl ? imgStage[rawUrl] ?? 0 : 2;
        const resolvedSrc =
          stage === 0 ? rawUrl : stage === 1 ? getProxiedMediaUrl(rawUrl) ?? "" : "";
        const showImg = Boolean(resolvedSrc && stage < 2);
        return (
          <div
            key={`${item.label ?? i}-${i}`}
            ref={(el: HTMLElement | null) => {
              panelRefs.current[i] = el;
            }}
            className={`group relative block min-w-0 min-h-0 flex-[1_1_0] cursor-pointer touch-manipulation select-none overflow-hidden bg-ivory-muted outline-none [transform-origin:center] [box-shadow:0_10px_28px_-18px_rgba(15,23,42,0.65)] focus-visible:[box-shadow:0_0_0_2px_var(--ag-accent),0_10px_28px_-18px_rgba(15,23,42,0.65)] ${
              isMobile ? "min-h-[42px]" : "[transform-style:preserve-3d]"
            }`}
            style={
              {
                borderRadius: `${radius}px`,
                "--ag-accent": accentColor,
                willChange: "flex-grow, transform",
              } as CSSProperties
            }
            onPointerDown={() => handlePointerDown(i)}
            onTouchStart={() => handlePointerDown(i)}
            onClick={() => handleClick(i)}
            onMouseEnter={() => handleEnter(i)}
            onFocus={(e) => handleFocus(i, e)}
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
                {showImg ? (
                  <img
                    src={resolvedSrc}
                    alt={item.alt || item.label || ""}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    draggable={false}
                    onError={() => handleImgError(rawUrl)}
                    className="block h-full w-full select-none object-cover [-webkit-user-drag:none]"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center hero-indigo-grad text-white/80">
                    <MapPin className="h-7 w-7" aria-hidden="true" />
                  </div>
                )}
              </span>
              <span
                className="pointer-events-none absolute inset-0"
                style={{ background: overlayBg }}
                aria-hidden="true"
              />
            </span>

            {/* Mobile collapsed bar header so users can read & tap any of the 10 places */}
            {isMobile && showLabels && (
              <span
                ref={(el: HTMLElement | null) => {
                  compactRefs.current[i] = el;
                }}
                className="pointer-events-none absolute inset-x-3 top-1/2 -translate-y-1/2 z-[2] flex items-center gap-2.5"
                aria-hidden="true"
              >
                {item.badge !== undefined && (
                  <span className="inline-flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-black/65 px-1.5 font-mono text-[10px] font-semibold text-white">
                    {item.badge}
                  </span>
                )}
                <span className="min-w-0 flex-1 truncate text-xs font-semibold text-white [text-shadow:0_1px_6px_rgba(0,0,0,0.75)]">
                  {item.label}
                </span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-white/80" aria-hidden="true" />
              </span>
            )}

            {/* Desktop badge or active mobile badge */}
            {item.badge !== undefined && (!isMobile || isActive) && (
              <span className="pointer-events-none absolute left-2.5 top-2.5 z-[2] rounded-full bg-black/60 px-2 py-0.5 font-mono text-[10px] font-semibold text-white">
                {item.badge}
              </span>
            )}

            {showLabels && (
              <span className="pointer-events-none absolute bottom-4 left-4 right-4 z-[2] flex items-center gap-3">
                <span
                  ref={(el: HTMLElement | null) => {
                    barRefs.current[i] = el;
                  }}
                  aria-hidden="true"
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
                    <span className="mt-0.5 block truncate text-[11px] font-medium text-white/80">
                      {item.subtitle}
                    </span>
                  )}
                </span>
                {item.link && isActive && (
                  <a
                    href={item.link}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                    onClick={(e) => e.stopPropagation()}
                    onPointerDown={(e) => e.stopPropagation()}
                    aria-label={`Open ${item.label ?? "link"}`}
                    className="pointer-events-auto shrink-0 inline-flex items-center gap-1.5 bg-[#B91C1C] hover:bg-[#991B1B] px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-white transition-colors"
                  >
                    <span>Open</span>
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                )}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default AccordionGallery;

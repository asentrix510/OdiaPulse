import { useEffect, useState } from "react";
import { useLanguage } from "../../hooks/useLanguage.tsx";

export function SkeletonBlock({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`editorial-shimmer rounded-none ${className}`}
    />
  );
}

/**
 * Branded Swiss-editorial loading bar + masthead status indicator.
 * Shows a gentle wake-up hint if a cold-started API takes more than 3.5s.
 */
export function EditorialLoader({ label }: { label?: string }) {
  const { lang, t } = useLanguage();
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setSlow(true), 3500);
    return () => window.clearTimeout(timer);
  }, []);

  const statusText =
    label ??
    (lang === "od" ? "ଓଡ଼ିଶା ପଲ୍ସ ତଥ୍ୟ ଲୋଡ୍ ହେଉଛି..." : t.common.loading);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="space-y-8"
    >
      {/* Slim fixed top vermilion progress rail */}
      <div className="fixed top-0 left-0 right-0 h-[3px] bg-ivory-muted z-50 overflow-hidden pointer-events-none">
        <div className="h-full bg-[#B91C1C] dark:bg-[#EF4444] editorial-progress-bar" />
      </div>

      {/* Inline Editorial Status Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b editorial-rule pb-3">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-2.5 bg-[#B91C1C] animate-pulse"
          />
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-charcoal">
            {statusText}
          </span>
        </div>
        {slow && (
          <span className="font-serif text-xs text-muted">
            {lang === "od"
              ? "ଲାଇଭ୍ ସର୍ଭର ସକ୍ରିୟ ହେଉଛି, ଦୟାକରି ଅଳ୍ପ ସମୟ ଅପେକ୍ଷା କରନ୍ତୁ..."
              : "Connecting to live feed, just a moment..."}
          </span>
        )}
      </div>

      <PageSkeleton cards={4} showHeader={false} />
    </div>
  );
}

export function PageSkeleton({
  cards = 4,
  showHeader = true,
}: {
  cards?: number;
  showHeader?: boolean;
}) {
  return (
    <div className="space-y-8" aria-busy="true">
      {showHeader && (
        <div className="fixed top-0 left-0 right-0 h-[3px] bg-ivory-muted z-50 overflow-hidden pointer-events-none">
          <div className="h-full bg-[#B91C1C] dark:bg-[#EF4444] editorial-progress-bar" />
        </div>
      )}

      {/* Editorial Hero Split Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 border-b editorial-rule pb-8">
        <div className="lg:col-span-5 flex flex-col justify-between gap-5 py-1">
          <div className="space-y-4">
            <SkeletonBlock className="h-3.5 w-32" />
            <SkeletonBlock className="h-12 w-full" />
            <SkeletonBlock className="h-12 w-3/4" />
            <SkeletonBlock className="h-5 w-5/6" />
          </div>
          <div className="flex gap-3">
            <SkeletonBlock className="h-11 w-44" />
            <SkeletonBlock className="h-11 w-36" />
          </div>
        </div>
        <div className="lg:col-span-7 relative flex">
          <SkeletonBlock className="h-[320px] sm:h-[380px] w-full" />
        </div>
      </div>

      {/* Two-Column Editorial Grid Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
          {Array.from({ length: Math.min(cards, 4) }).map((_, idx) => (
            <div key={idx} className="space-y-3">
              <SkeletonBlock className="aspect-[16/10] w-full" />
              <SkeletonBlock className="h-3 w-24" />
              <SkeletonBlock className="h-6 w-4/5" />
              <SkeletonBlock className="h-4 w-full" />
            </div>
          ))}
        </div>
        <div className="lg:col-span-4 space-y-4 lg:border-l lg:border-ivory-border lg:pl-8">
          <SkeletonBlock className="h-4 w-36" />
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="space-y-2 border-b border-ivory-border pb-4">
              <SkeletonBlock className="h-2.5 w-20" />
              <SkeletonBlock className="h-5 w-full" />
              <SkeletonBlock className="h-5 w-2/3" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

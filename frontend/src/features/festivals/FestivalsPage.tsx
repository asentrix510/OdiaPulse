import { useState } from "react";
import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { ArrowRight, Flame, Search, X } from "lucide-react";
import { useCachedApi, useDebouncedValue } from "../../hooks/useCachedApi.ts";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { api, apiPaths, handleMediaImgError, resolveMediaUrl } from "../../services/api.ts";
import { useRotatingMedia, type MediaAsset } from "../../utils/districtMedia.ts";
import { Card } from "../../components/ui/Card.tsx";
import { PageSkeleton } from "../../components/ui/Skeleton.tsx";

export function FestivalsPage() {
  const { lang, t, pick } = useLanguage();
  const [category, setCategory] = useState<string>("");
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedValue(query, 200);
  const trimmedQuery = debouncedQuery.trim() || undefined;
  const loadErrorMsg =
    lang === "od"
      ? "ପର୍ବପର୍ବାଣି ତଥ୍ୟ ଲୋଡ୍ ହୋଇପାରିଲା ନାହିଁ। ଦୟାକରି କିଛି ସମୟ ପରେ ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।"
      : "Unable to load festivals right now. Please try again in a moment.";

  const festParams = { category: category || undefined, q: trimmedQuery };
  const upcomingParams = { days: 45, include_lunar: true };

  const {
    data: festRes,
    loading: festLoading,
    error: festError,
  } = useCachedApi(
    apiPaths.festivals(festParams),
    () => api.getFestivals(festParams),
    loadErrorMsg
  );
  const { data: upRes } = useCachedApi(
    apiPaths.upcomingObservances(upcomingParams),
    () => api.getUpcomingObservances(upcomingParams),
    loadErrorMsg
  );

  const { data: festivalMediaRes } = useCachedApi(
    apiPaths.festivalMedia(),
    () => api.getFestivalMedia(),
    ""
  );
  const festivalPool: MediaAsset[] = (festivalMediaRes?.items ?? []).flatMap(
    (item): MediaAsset[] => {
      const src = resolveMediaUrl(item.image_url);
      return src
        ? [{ src, alt: item.title, captionEn: item.title, captionOd: item.title, sourceUrl: item.source_url }]
        : [];
    }
  );
  const festivalMedia = useRotatingMedia(festivalPool, 10_000, "festivals-hub");

  const festivals = festRes?.items ?? [];
  const upcoming = upRes?.items.slice(0, 6) ?? [];
  const loading = festLoading && !festRes;
  const error = festError;

  const categories = [
    { key: "", label: t.festivals.allCategories },
    { key: "major_festival", label: t.festivals.majorFestivals },
    { key: "lunar_observance", label: t.festivals.lunarObservances },
    { key: "regional_temple", label: t.festivals.templeFestivals },
    { key: "cultural_day", label: t.festivals.culturalDays },
  ];

  function formatCountdown(days: number | null): string | null {
    if (days === null) return null;
    if (days === 0) return t.common.todayLabel;
    if (days === 1) return t.common.tomorrow;
    return `${days} ${t.common.daysLeft}`;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Stitch Editorial Header */}
      <header className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 border-b border-ivory-border pb-4">
        <div className="min-w-0 space-y-1">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-forest">
            <Flame className="h-3.5 w-3.5 text-terracotta" aria-hidden="true" />
            <span>{lang === "od" ? "ପର୍ବପର୍ବାଣି ହବ୍" : "FESTIVALS HUB"}</span>
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-charcoal tracking-tight">
            {lang === "od" ? t.nav.festivals : "Odisha Festivals & Observances"}
          </h1>
        </div>

        <div className="relative w-full sm:w-80 shrink-0">
          <Search className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === "od"
                ? "ପର୍ବ ଖୋଜନ୍ତୁ (ରଜ, ନୂଆଖାଇ, ପୂର୍ଣ୍ଣିମା...)"
                : "Search festivals in English or ଓଡ଼ିଆ..."
            }
            aria-label={t.common.search}
            className="w-full min-h-[42px] rounded-full border border-ivory-border bg-ivory-card pl-10 pr-9 py-2 text-xs sm:text-sm text-charcoal placeholder:text-muted/70 focus:outline-none focus:border-forest transition-colors"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-6 w-6 items-center justify-center rounded-full text-muted hover:bg-ivory-muted cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </header>

      {/* Upcoming Events Countdown */}
      {upcoming.length > 0 && !query && !category && (
        <section className="space-y-3">
          <h2 className="font-display text-lg sm:text-xl font-bold text-charcoal">
            {lang === "od" ? t.briefing.upcomingEvents : "Upcoming Events Countdown"}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {upcoming.slice(0, 3).map((item, idx) => {
              const countdown = formatCountdown(item.days_remaining);
              const isCoral = idx === 0;
              const isIndigo = idx === 1;
              const isGradientCard = isCoral || isIndigo;

              return (
                <Link
                  key={`${item.slug}-${item.event_date}`}
                  to={`/festivals/${item.slug}`}
                  className={`relative overflow-hidden group rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-2.5 transition-transform hover:-translate-y-0.5 ${
                    isCoral
                      ? "coral-amber-grad text-white"
                      : isIndigo
                      ? "hero-indigo-grad text-white"
                      : "bg-ivory-card border border-ivory-border text-charcoal hover:border-forest/40"
                  }`}
                >
                  {isGradientCard && festivalPool.length > 0 && (
                    <img
                      key={festivalPool[(festivalMedia.index + idx) % festivalPool.length].src}
                      src={festivalPool[(festivalMedia.index + idx) % festivalPool.length].src}
                      alt={festivalPool[(festivalMedia.index + idx) % festivalPool.length].alt}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={(e) =>
                        handleMediaImgError(
                          e.currentTarget,
                          festivalPool[(festivalMedia.index + idx) % festivalPool.length].src
                        )
                      }
                      className="absolute inset-0 h-full w-full object-cover opacity-30 group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <span
                      className={`font-label text-[11px] font-semibold uppercase tracking-wider ${
                        isGradientCard ? "text-white/85" : "text-forest"
                      }`}
                    >
                      {item.odia_month || (lang === "od" ? "ଓଡ଼ିଆ ପାଞ୍ଜି" : "Odisha Panjika")}
                    </span>
                    {countdown && (
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-label text-[11px] font-semibold ${
                          isGradientCard
                            ? "bg-white/20 text-white"
                            : "bg-forest-soft text-forest"
                        }`}
                      >
                        {countdown}
                      </span>
                    )}
                  </div>

                  <h3
                    className={`relative z-10 font-display text-lg sm:text-xl font-bold leading-snug ${
                      isGradientCard ? "text-white" : "text-charcoal group-hover:text-forest"
                    }`}
                  >
                    {pick(item.name)}
                  </h3>

                  <p
                    className={`relative z-10 font-mono text-xs ${
                      isGradientCard ? "text-white/90" : "text-muted"
                    }`}
                  >
                    {item.event_date}
                    {item.tithi_window ? ` • ${pick(item.tithi_window.display)}` : ""}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Category filters */}
      <div className="no-scrollbar flex flex-wrap items-center gap-2 pb-1">
        {categories.map((c) => (
          <button
            key={c.key}
            type="button"
            onClick={() => setCategory(c.key)}
            className={`shrink-0 min-h-[38px] rounded-full px-4 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
              category === c.key
                ? "bg-forest text-white dark:text-[#0B1933] border-forest"
                : "bg-ivory-muted/90 text-charcoal border-ivory-border hover:bg-ivory-card"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {error && (
        <Card accent="terracotta">
          <p className="text-sm text-terracotta">{error}</p>
        </Card>
      )}

      {loading && !error ? (
        <PageSkeleton cards={6} />
      ) : festivals.length === 0 ? (
        <Card className="py-12 text-center text-sm text-muted">
          {lang === "od" ? "ଆପଣଙ୍କ ସନ୍ଧାନ ଅନୁସାରେ କୌଣସି ପର୍ବ ମିଳିଲା ନାହିଁ।" : "No festivals matched your filter."}
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {festivals.map((f) => {
            const countdown = formatCountdown(f.days_remaining);
            const secondaryTitle = lang === "en" ? f.name.od : null;
            return (
              <Link key={f.slug} to={`/festivals/${f.slug}`} className="group block">
                <Card
                  interactive
                  className="h-full p-5 sm:p-6 flex flex-col justify-between gap-4 hover:border-forest/40"
                >
                  <div className="space-y-2.5">
                    {(countdown || f.is_government_holiday) && (
                      <div className="flex flex-wrap items-center gap-2">
                        {countdown && (
                          <span className="px-2.5 py-0.5 rounded-full bg-forest-soft text-forest text-[11px] font-semibold">
                            {countdown}
                          </span>
                        )}
                        {f.is_government_holiday && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#D1FAE5] text-[#064E3B] dark:bg-[#0B3B2E] dark:text-[#A7F3D0] text-[11px] font-semibold">
                            {lang === "od" ? "ସରକାରୀ ଛୁଟି" : "Govt. Holiday"}
                          </span>
                        )}
                      </div>
                    )}

                    <div>
                      <h3 className="font-display text-lg sm:text-xl font-bold text-charcoal group-hover:text-forest transition-colors leading-snug">
                        {pick(f.name)}
                      </h3>
                      {secondaryTitle && (
                        <p className="font-odia text-xs font-medium text-forest mt-0.5">
                          {secondaryTitle}
                        </p>
                      )}
                    </div>

                    <p className="text-sm text-muted leading-relaxed line-clamp-3">
                      {pick(f.short_summary)}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-ivory-border flex items-center justify-between gap-3">
                    <div className="min-w-0 font-mono text-xs">
                      <div className="font-medium text-charcoal truncate">
                        {f.next_date ??
                          (lang === "od" ? "ପ୍ରତି ମାସରେ ପାଳିତ" : "Recurring monthly")}
                      </div>
                      {f.next_tithi_window && (
                        <div className="text-[11px] text-muted truncate mt-0.5">
                          {pick(f.next_tithi_window.display)}
                        </div>
                      )}
                    </div>
                    <span className="shrink-0 inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-forest text-white dark:text-[#0B1933] text-xs font-semibold group-hover:opacity-90 transition-opacity">
                      <span>{lang === "od" ? "ବିବରଣୀ" : "Details"}</span>
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}

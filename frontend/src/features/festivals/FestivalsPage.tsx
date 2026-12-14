import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Calendar, Clock, Flame, Search, X } from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { api } from "../../services/api.ts";
import type { FestivalListItem, UpcomingObservanceItem } from "../../types/api.ts";
import { Badge } from "../../components/ui/Badge.tsx";
import { Card } from "../../components/ui/Card.tsx";
import { PageHeader } from "../../components/ui/PageHeader.tsx";
import { PageSkeleton } from "../../components/ui/Skeleton.tsx";

export function FestivalsPage() {
  const { t, pick } = useLanguage();
  const [category, setCategory] = useState<string>("");
  const [query, setQuery] = useState("");
  const [festivals, setFestivals] = useState<FestivalListItem[]>([]);
  const [upcoming, setUpcoming] = useState<UpcomingObservanceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    Promise.all([
      api.getFestivals({
        category: category || undefined,
        q: query.trim() || undefined,
      }),
      api.getUpcomingObservances({ days: 45, include_lunar: true }),
    ])
      .then(([festRes, upRes]) => {
        if (!active) return;
        setFestivals(festRes.items);
        setUpcoming(upRes.items.slice(0, 6));
      })
      .catch(() => {
        if (active) setError("Could not load festivals. Ensure backend is running.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [category, query]);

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
      <PageHeader
        icon={<Flame className="h-5 w-5 text-terracotta" />}
        title={t.nav.festivals}
        actions={
          <div className="relative w-full sm:w-72">
            <Search className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`${t.common.search} (Raja, Nuakhai, ପୂର୍ଣ୍ଣିମା...)`}
              className="w-full min-h-[40px] rounded-full border border-ivory-border bg-ivory-card pl-10 pr-9 py-2 text-xs sm:text-sm text-charcoal placeholder:text-muted/70 focus:outline-none focus:border-forest"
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
        }
      />

      {/* Upcoming Countdowns */}
      {upcoming.length > 0 && !query && !category && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-charcoal">
            {t.briefing.upcomingEvents}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {upcoming.map((item) => (
              <Link
                key={`${item.slug}-${item.event_date}`}
                to={`/festivals/${item.slug}`}
                className="group block"
              >
                <Card
                  accent={item.is_major ? "terracotta" : "saffron"}
                  interactive
                  className="h-full"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-charcoal group-hover:text-terracotta transition-colors">
                      {pick(item.name)}
                    </h3>
                    <Badge variant={item.days_remaining <= 1 ? "terracotta" : "forest"}>
                      {formatCountdown(item.days_remaining)}
                    </Badge>
                  </div>
                  <div className="mt-2 flex items-center gap-1.5 text-xs text-muted">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{item.event_date}</span>
                    {item.odia_month && <span>• {item.odia_month}</span>}
                  </div>
                  {item.tithi_window && (
                    <div className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] font-medium text-forest bg-forest-soft rounded-xl px-2.5 py-1">
                      <Clock className="h-3 w-3 shrink-0" />
                      <span>{pick(item.tithi_window.display)}</span>
                    </div>
                  )}
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Category filters */}
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        {categories.map((c) => (
          <button
            key={c.key}
            type="button"
            onClick={() => setCategory(c.key)}
            className={`shrink-0 min-h-[38px] rounded-full px-4 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
              category === c.key
                ? "bg-forest text-white border-forest shadow-xs"
                : "bg-ivory-card text-charcoal border-ivory-border hover:bg-ivory-muted"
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
        <PageSkeleton cards={4} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {festivals.map((f) => {
            const countdown = formatCountdown(f.days_remaining);
            return (
              <Link key={f.slug} to={`/festivals/${f.slug}`} className="group block">
                <Card interactive className="h-full flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="text-lg font-bold text-charcoal group-hover:text-forest transition-colors flex items-center gap-1.5">
                        <span>{pick(f.name)}</span>
                        <ArrowUpRight className="h-4 w-4 text-muted group-hover:text-forest transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </h3>
                      <div className="flex items-center gap-1.5">
                        {f.is_government_holiday && <Badge variant="saffron">Govt Holiday</Badge>}
                        {countdown && <Badge variant="forest">{countdown}</Badge>}
                      </div>
                    </div>
                    <p className="mt-2 text-sm text-muted leading-relaxed">
                      {pick(f.short_summary)}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-ivory-border flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                    <span>{f.next_date ?? "Recurring monthly"}</span>
                    {f.next_tithi_window && (
                      <span className="inline-flex items-center gap-1 text-forest font-medium">
                        <Clock className="h-3 w-3" />
                        {pick(f.next_tithi_window.display)}
                      </span>
                    )}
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

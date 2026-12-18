import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowUpRight,
  MapPin,
  Newspaper,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { useDebouncedValue } from "../../hooks/useCachedApi.ts";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { useLocality } from "../../hooks/useLocality.tsx";
import { api, apiPaths, invalidateApiCache, peekApiCache } from "../../services/api.ts";
import type { NewsArticle, NewsCategoryItem, NewsListResponse } from "../../types/api.ts";
import { Card } from "../../components/ui/Card.tsx";
import { PageSkeleton } from "../../components/ui/Skeleton.tsx";

export function NewsPage() {
  const { lang, t, pick } = useLanguage();
  const { district, districtSlug } = useLocality();

  const [category, setCategory] = useState<string>("");
  const [districtOnly, setDistrictOnly] = useState<boolean>(true);
  const [query, setQuery] = useState<string>("");
  const debouncedQuery = useDebouncedValue(query, 220);
  const [page, setPage] = useState<number>(1);
  const [refreshTick, setRefreshTick] = useState<number>(0);

  const pageSize = 12;
  const newsParams = {
    category: category || undefined,
    district: category === "national" ? undefined : districtOnly ? districtSlug : undefined,
    q: debouncedQuery.trim() || undefined,
    page,
    page_size: pageSize,
  };
  const cachePath = apiPaths.news(newsParams);
  const initialHit = peekApiCache<NewsListResponse>(cachePath);

  const [categories, setCategories] = useState<NewsCategoryItem[]>(() => initialHit?.data.categories ?? []);
  const [articles, setArticles] = useState<NewsArticle[]>(() => initialHit?.data.articles ?? []);
  const [total, setTotal] = useState<number>(() => initialHit?.data.total ?? 0);
  const [loading, setLoading] = useState<boolean>(() => !initialHit);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const hit = refreshTick === 0 ? peekApiCache<NewsListResponse>(cachePath) : null;
    if (hit) {
      setCategories(hit.data.categories);
      setArticles(hit.data.articles);
      setTotal(hit.data.total);
      setLoading(false);
      setError(null);
      if (hit.isFresh) return;
    } else if (articles.length === 0) {
      setLoading(true);
    }

    let active = true;
    setError(null);
    api
      .getNews(newsParams)
      .then((res) => {
        if (!active) return;
        setCategories(res.categories);
        setArticles(res.articles);
        setTotal(res.total);
      })
      .catch(() => {
        if (active && !hit) setError(t.news.loadError);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cachePath, refreshTick, t.news.loadError]);

  async function handleRefresh() {
    setRefreshing(true);
    try {
      try {
        await api.refreshNews();
      } catch {
        // Production restricts manual RSS scraping via X-Admin-Key; still reload latest cached DB headlines
      }
      invalidateApiCache("/news");
      setPage(1);
      setRefreshTick((n) => n + 1);
    } finally {
      setRefreshing(false);
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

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
            <Newspaper className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.news.eyebrow}</span>
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-charcoal tracking-tight">
            {t.news.pageTitle}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder={t.news.searchPlaceholder}
              aria-label={t.common.search}
              className="w-full min-h-[40px] rounded-full border border-ivory-border bg-ivory-card pl-10 pr-8 py-2 text-xs sm:text-sm text-charcoal focus:outline-none focus:border-forest transition-colors"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setQuery("");
                  setPage(1);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-6 w-6 items-center justify-center rounded-full text-muted hover:bg-ivory-muted cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => void handleRefresh()}
            disabled={refreshing}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-white dark:text-[#0B1933] hover:opacity-95 disabled:opacity-60 transition-opacity cursor-pointer shrink-0"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            <span>{t.news.refresh}</span>
          </button>
        </div>
      </header>

      {/* Category Pills & Scope Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => {
              setCategory("");
              setPage(1);
            }}
            className={`shrink-0 min-h-[36px] rounded-full px-4 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
              category === ""
                ? "bg-forest text-white dark:text-[#0B1933] border-forest"
                : "bg-ivory-muted/90 text-charcoal border-ivory-border hover:bg-ivory-card"
            }`}
          >
            {t.festivals.allCategories}
          </button>
          {categories.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => {
                setCategory(c.key);
                setPage(1);
              }}
              className={`shrink-0 min-h-[36px] rounded-full px-4 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                category === c.key
                  ? "bg-forest text-white dark:text-[#0B1933] border-forest"
                  : "bg-ivory-muted/90 text-charcoal border-ivory-border hover:bg-ivory-card"
              }`}
            >
              {pick(c.label)}
            </button>
          ))}
        </div>

        {category !== "national" && (
          <div
            role="group"
            aria-label="News locality scope"
            className="inline-flex p-1 rounded-full bg-ivory-muted border border-ivory-border shrink-0"
          >
            <button
              type="button"
              onClick={() => {
                setDistrictOnly(true);
                setPage(1);
              }}
              className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                districtOnly
                  ? "bg-forest text-white dark:text-[#0B1933]"
                  : "text-muted hover:text-charcoal"
              }`}
            >
              <MapPin className="h-3 w-3" />
              <span>
                {pick(district.name)}
                {lang === "en" ? ` ${t.news.districtFocus}` : ""}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setDistrictOnly(false);
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                !districtOnly
                  ? "bg-forest text-white dark:text-[#0B1933]"
                  : "text-muted hover:text-charcoal"
              }`}
            >
              {t.news.allOdisha}
            </button>
          </div>
        )}
      </div>

      {error && (
        <Card accent="terracotta">
          <p className="text-sm text-terracotta">{error}</p>
        </Card>
      )}

      {loading && !error ? (
        <PageSkeleton cards={4} />
      ) : articles.length === 0 ? (
        <Card className="py-12 text-center text-sm text-muted">
          {t.news.noArticles}
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {articles.map((a) => (
            <a
              key={a.id}
              href={a.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block group"
            >
              <Card
                interactive
                className="h-full p-5 sm:p-6 flex flex-col justify-between gap-4 hover:border-forest/40"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-forest-soft text-forest text-[11px] font-semibold">
                      {pick(a.category_label)}
                    </span>
                    {a.district_slug && (
                      <span className="px-2.5 py-0.5 rounded-full bg-ivory-muted text-charcoal/85 border border-ivory-border text-[11px] font-semibold capitalize">
                        {a.district_slug.replace(/-/g, " ")}
                      </span>
                    )}
                  </div>

                  <h2 className="font-display text-lg sm:text-xl font-bold text-charcoal group-hover:text-forest transition-colors leading-snug">
                    {a.title}
                  </h2>

                  {a.summary && (
                    <p className="text-sm text-muted line-clamp-3 leading-relaxed">
                      {a.summary}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-ivory-border text-xs">
                  <span className="text-muted truncate">
                    {a.source_name} •{" "}
                    {new Date(a.published_at).toLocaleDateString(
                      lang === "od" ? "or-IN" : "en-IN"
                    )}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-forest shrink-0">
                    <span>{t.news.readFullStory}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </Card>
            </a>
          ))}
        </div>
      )}

      {!loading && articles.length > 0 && (
        <div className="flex items-center justify-between border-t border-ivory-border pt-4">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="min-h-[40px] rounded-full border border-ivory-border bg-ivory-card px-4 py-1.5 text-xs font-semibold text-charcoal hover:bg-ivory-muted disabled:opacity-40 transition-colors cursor-pointer"
          >
            ← {t.common.previous}
          </button>
          <span className="font-mono text-xs sm:text-sm text-muted">
            {t.news.pageLabel} {page} {t.news.ofLabel} {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="min-h-[40px] rounded-full border border-ivory-border bg-ivory-card px-4 py-1.5 text-xs font-semibold text-charcoal hover:bg-ivory-muted disabled:opacity-40 transition-colors cursor-pointer"
          >
            {t.common.next} →
          </button>
        </div>
      )}
    </motion.div>
  );
}

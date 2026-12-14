import { useCallback, useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowUpRight,
  ExternalLink,
  MapPin,
  Newspaper,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { useLocality } from "../../hooks/useLocality.tsx";
import { api } from "../../services/api.ts";
import type { NewsArticle, NewsCategoryItem } from "../../types/api.ts";
import { Badge } from "../../components/ui/Badge.tsx";
import { Card } from "../../components/ui/Card.tsx";
import { PageHeader } from "../../components/ui/PageHeader.tsx";
import { PageSkeleton } from "../../components/ui/Skeleton.tsx";

export function NewsPage() {
  const { lang, t, pick } = useLanguage();
  const { district, districtSlug } = useLocality();

  const [category, setCategory] = useState<string>("");
  const [districtOnly, setDistrictOnly] = useState<boolean>(true);
  const [query, setQuery] = useState<string>("");
  const [page, setPage] = useState<number>(1);

  const [categories, setCategories] = useState<NewsCategoryItem[]>([]);
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const pageSize = 12;

  const loadNews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getNews({
        category: category || undefined,
        district: category === "national" ? undefined : districtOnly ? districtSlug : undefined,
        q: query.trim() || undefined,
        page,
        page_size: pageSize,
      });
      setCategories(res.categories);
      setArticles(res.articles);
      setTotal(res.total);
    } catch {
      setError("Could not load news feed. Ensure backend is running.");
    } finally {
      setLoading(false);
    }
  }, [category, districtOnly, districtSlug, query, page]);

  useEffect(() => {
    void loadNews();
  }, [loadNews]);

  async function handleRefresh() {
    setRefreshing(true);
    try {
      await api.refreshNews();
      setPage(1);
      await loadNews();
    } finally {
      setRefreshing(false);
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const leadArticle = page === 1 && !query.trim() && articles.length > 1 ? articles[0] : null;
  const gridArticles = leadArticle ? articles.slice(1) : articles;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      <PageHeader
        icon={<Newspaper className="h-5 w-5 text-forest" />}
        title={t.nav.news}
        subtitle={
          category !== "national"
            ? districtOnly
              ? `${pick(district.name)} Focus`
              : "All Odisha"
            : undefined
        }
        actions={
          <>
            <div className="relative flex-1 sm:w-64">
              <Search className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder={t.common.search}
                className="w-full min-h-[40px] rounded-full border border-ivory-border bg-ivory-card pl-10 pr-8 py-2 text-xs sm:text-sm text-charcoal focus:outline-none focus:border-forest"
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
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-ivory-border bg-ivory-card px-4 py-2 text-xs font-semibold text-charcoal hover:bg-ivory-muted disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 text-forest ${refreshing ? "animate-spin" : ""}`} />
              <span>{lang === "od" ? "ରିଫ୍ରେସ୍" : "Refresh"}</span>
            </button>
          </>
        }
      />

      {/* Category & Locality filter bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => {
              setCategory("");
              setPage(1);
            }}
            className={`shrink-0 min-h-[38px] rounded-full px-4 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
              category === ""
                ? "bg-forest text-white border-forest shadow-xs"
                : "bg-ivory-card text-charcoal border-ivory-border hover:bg-ivory-muted"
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
              className={`shrink-0 min-h-[38px] rounded-full px-4 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                category === c.key
                  ? "bg-forest text-white border-forest shadow-xs"
                  : "bg-ivory-card text-charcoal border-ivory-border hover:bg-ivory-muted"
              }`}
            >
              {pick(c.label)}
            </button>
          ))}
        </div>

        {category !== "national" && (
          <button
            type="button"
            onClick={() => {
              setDistrictOnly((v) => !v);
              setPage(1);
            }}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              districtOnly
                ? "border-terracotta/40 bg-terracotta-soft text-terracotta"
                : "border-ivory-border bg-ivory-card text-muted hover:text-charcoal"
            }`}
          >
            <MapPin className="h-3.5 w-3.5" />
            <span>
              {districtOnly ? `${pick(district.name)} Focus` : "All Odisha"}
            </span>
          </button>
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
          No articles matched your filter.
        </Card>
      ) : (
        <div className="space-y-5">
          {/* Lead Editorial Story */}
          {leadArticle && (
            <a
              href={leadArticle.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block group"
            >
              <Card
                accent="forest"
                interactive
                className="bg-gradient-to-br from-forest-soft/50 via-ivory-card to-ivory-card space-y-3 p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="forest">{pick(leadArticle.category_label)}</Badge>
                    {leadArticle.district_slug && (
                      <Badge variant="terracotta">{leadArticle.district_slug}</Badge>
                    )}
                    <Badge variant="saffron">Lead Story</Badge>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-muted group-hover:text-forest transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>

                <h2 className="text-xl sm:text-2xl font-bold text-charcoal group-hover:text-forest transition-colors leading-snug">
                  {leadArticle.title}
                </h2>

                {leadArticle.summary && (
                  <p className="text-sm text-muted leading-relaxed line-clamp-3 max-w-4xl">
                    {leadArticle.summary}
                  </p>
                )}

                <div className="pt-2 border-t border-ivory-border flex items-center justify-between text-xs text-muted">
                  <span className="font-semibold text-charcoal/85">{leadArticle.source_name}</span>
                  <span>{new Date(leadArticle.published_at).toLocaleDateString()}</span>
                </div>
              </Card>
            </a>
          )}

          {/* Editorial Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {gridArticles.map((a) => (
              <a
                key={a.id}
                href={a.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block group"
              >
                <Card interactive className="h-full flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="forest">{pick(a.category_label)}</Badge>
                        {a.district_slug && (
                          <Badge variant="terracotta">{a.district_slug}</Badge>
                        )}
                      </div>
                      <ExternalLink className="h-3.5 w-3.5 text-muted group-hover:text-forest transition-colors" />
                    </div>
                    <h2 className="text-base font-bold text-charcoal group-hover:text-forest transition-colors leading-snug">
                      {a.title}
                    </h2>
                    {a.summary && (
                      <p className="mt-2 text-xs text-muted line-clamp-3 leading-relaxed">
                        {a.summary}
                      </p>
                    )}
                  </div>

                  <div className="pt-2.5 border-t border-ivory-border flex items-center justify-between text-[11px] text-muted">
                    <span className="font-semibold text-charcoal/80">{a.source_name}</span>
                    <span>{new Date(a.published_at).toLocaleDateString()}</span>
                  </div>
                </Card>
              </a>
            ))}
          </div>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="min-h-[40px] rounded-full border border-ivory-border bg-ivory-card px-4 py-1.5 text-xs font-semibold text-charcoal hover:bg-ivory-muted disabled:opacity-40 cursor-pointer"
          >
            {t.common.previous}
          </button>
          <span className="text-xs font-medium text-muted">
            {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="min-h-[40px] rounded-full border border-ivory-border bg-ivory-card px-4 py-1.5 text-xs font-semibold text-charcoal hover:bg-ivory-muted disabled:opacity-40 cursor-pointer"
          >
            {t.common.next}
          </button>
        </div>
      )}
    </motion.div>
  );
}

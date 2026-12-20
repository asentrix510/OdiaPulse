import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { useDebouncedValue } from "../../hooks/useCachedApi.ts";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { useLocality } from "../../hooks/useLocality.tsx";
import {
  api,
  apiPaths,
  handleMediaImgError,
  invalidateApiCache,
  peekApiCache,
  resolveMediaUrl,
} from "../../services/api.ts";
import type { NewsArticle, NewsCategoryItem, NewsListResponse } from "../../types/api.ts";
import { Card } from "../../components/ui/Card.tsx";
import { EditorialLoader } from "../../components/ui/Skeleton.tsx";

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
  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(lang === "od" ? "or-IN" : "en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const showEditorialFront = page === 1 && !debouncedQuery.trim() && articles.length >= 3;
  const leadArticle = showEditorialFront ? articles[0] : null;
  const pickArticles = showEditorialFront ? articles.slice(1, 3) : [];
  const latestArticles = showEditorialFront ? articles.slice(3, 7) : [];
  const remainingArticles = showEditorialFront ? articles.slice(7) : articles;

  // Only show a photo when the article itself supplies a real matching image — never substitute unrelated tourist photos
  const getArticleImage = (article: NewsArticle) => {
    const direct = resolveMediaUrl(article.image_url);
    return direct ? { src: direct, alt: article.title } : null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-8"
    >
      {/* Editorial News Masthead */}
      <header className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 border-b editorial-rule pb-5">
        <div className="min-w-0 space-y-2">
          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-charcoal">
              {t.news.eyebrow}
            </span>
            <span className="h-[2px] w-7 bg-[#B91C1C]" aria-hidden="true" />
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              {pick(district.name)}
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-[42px] font-extrabold text-charcoal leading-[1.04] tracking-[-0.03em]">
            {t.news.pageTitle}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder={t.news.searchPlaceholder}
              aria-label={t.common.search}
              className="w-full min-h-[40px] border border-ivory-border bg-ivory-card pl-9 pr-8 py-2 text-xs sm:text-sm text-charcoal focus:outline-none focus:border-charcoal transition-colors"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setQuery("");
                  setPage(1);
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-6 w-6 items-center justify-center text-muted hover:bg-ivory-muted cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => void handleRefresh()}
            disabled={refreshing}
            className="inline-flex min-h-[40px] items-center gap-1.5 editorial-cta px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] disabled:opacity-60 transition-colors cursor-pointer shrink-0"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            <span>{t.news.refresh}</span>
          </button>
        </div>
      </header>

      {/* Hairline-Ruled Category Strip & Scope Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ivory-border pb-3">
        <div className="no-scrollbar flex items-center gap-5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => {
              setCategory("");
              setPage(1);
            }}
            className={`shrink-0 pb-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.1em] border-b-2 transition-colors cursor-pointer ${
              category === ""
                ? "text-[#B91C1C] dark:text-[#F87171] border-[#B91C1C]"
                : "text-muted border-transparent hover:text-charcoal"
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
              className={`shrink-0 pb-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.1em] border-b-2 transition-colors cursor-pointer ${
                category === c.key
                  ? "text-[#B91C1C] dark:text-[#F87171] border-[#B91C1C]"
                  : "text-muted border-transparent hover:text-charcoal"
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
            className="inline-flex border editorial-rule bg-ivory-card shrink-0"
          >
            <button
              type="button"
              onClick={() => {
                setDistrictOnly(true);
                setPage(1);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                districtOnly ? "editorial-cta" : "text-muted hover:text-charcoal"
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
              className={`px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] border-l border-ivory-border transition-colors cursor-pointer ${
                !districtOnly ? "editorial-cta" : "text-muted hover:text-charcoal"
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
        <EditorialLoader />
      ) : articles.length === 0 ? (
        <Card className="py-12 text-center font-serif text-base text-muted">
          {t.news.noArticles}
        </Card>
      ) : (
        <div className="space-y-10">
          {/* Lead Editorial Feature Story (Inspired by The Cultural Review Hero) */}
          {leadArticle && (
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch border-b editorial-rule pb-10">
              <div className="lg:col-span-5 flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[11px] font-bold uppercase tracking-[0.15em] text-[#B91C1C] dark:text-[#F87171]">
                      {leadArticle.source_name}
                    </span>
                    <span className="h-[2px] w-6 bg-[#B91C1C]" aria-hidden="true" />
                    <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                      {formatDate(leadArticle.published_at)}
                    </span>
                  </div>

                  <h2 className="font-display text-3xl sm:text-[40px] font-extrabold text-charcoal leading-[1.06] tracking-[-0.03em]">
                    <a
                      href={leadArticle.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#B91C1C] dark:hover:text-[#F87171] transition-colors"
                    >
                      {leadArticle.title}
                    </a>
                  </h2>

                  {leadArticle.summary && (
                    <p className="font-serif text-[17px] leading-[1.6] text-muted line-clamp-4">
                      {leadArticle.summary}
                    </p>
                  )}
                </div>

                <a
                  href={leadArticle.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="self-start inline-flex min-h-[42px] items-center gap-2 editorial-cta px-6 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors"
                >
                  <span>{t.news.readFullStory}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>

              {(() => {
                const img = getArticleImage(leadArticle);
                if (img) {
                  return (
                    <a
                      href={leadArticle.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="lg:col-span-7 relative min-h-[300px] sm:min-h-[360px] flex group overflow-hidden"
                    >
                      <div
                        aria-hidden="true"
                        className="hidden sm:block absolute top-0 right-0 bottom-0 w-[44%] editorial-crimson-block"
                      />
                      <div className="relative z-10 w-full sm:w-[92%] bg-[#141416] overflow-hidden flex flex-col justify-end">
                        <img
                          key={img.src}
                          src={img.src}
                          alt={img.alt}
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={(e) => handleMediaImgError(e.currentTarget, img.src)}
                          className="absolute inset-0 h-full w-full object-cover contrast-[1.06] group-hover:scale-[1.03] transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                        <div className="relative z-10 p-5 sm:p-7 flex items-end justify-between gap-4">
                          <div className="border-l-4 border-[#DC2626] pl-4">
                            <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-white/85 block">
                              {pick(leadArticle.category_label)}
                            </span>
                            <span className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-white leading-tight block mt-1">
                              {leadArticle.district_slug
                                ? leadArticle.district_slug.replace(/-/g, " ")
                                : t.news.allOdisha}
                            </span>
                          </div>
                        </div>
                      </div>
                    </a>
                  );
                }
                return (
                  <a
                    href={leadArticle.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lg:col-span-7 editorial-crimson-block text-white p-7 sm:p-10 flex flex-col justify-between gap-6 group"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-white/85">
                        {pick(leadArticle.category_label)}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-white/80">
                        {leadArticle.district_slug
                          ? leadArticle.district_slug.replace(/-/g, " ")
                          : t.news.allOdisha}
                      </span>
                    </div>
                    <div className="border-l-4 border-white/85 pl-5 space-y-2">
                      <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/85 block">
                        {leadArticle.source_name}
                      </span>
                      <p className="font-display text-2xl sm:text-3xl font-extrabold leading-tight text-white group-hover:underline underline-offset-4">
                        {leadArticle.title}
                      </p>
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/80">
                      {formatDate(leadArticle.published_at)}
                    </span>
                  </a>
                );
              })()}
            </section>
          )}

          {/* Two-Column Magazine Band: 2-Up Feature News + Latest Dispatches */}
          {showEditorialFront && (
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0 items-start border-b editorial-rule pb-10">
              <div className="lg:col-span-8 lg:pr-8 space-y-5">
                <div className="flex items-center justify-between border-b editorial-rule pb-2">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-charcoal">
                    {lang === "od" ? "ମୁଖ୍ୟ ସମ୍ବାଦ" : "TOP STORIES"}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {pickArticles.map((a) => {
                    const img = getArticleImage(a);
                    return (
                      <a
                        key={a.id}
                        href={a.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`group flex flex-col gap-3 ${
                          img ? "" : "border border-ivory-border bg-ivory-card p-5 justify-between hover:border-charcoal/60 transition-colors"
                        }`}
                      >
                        {img && (
                          <div className="relative aspect-[16/10] w-full overflow-hidden bg-ivory-muted">
                            <img
                              key={img.src}
                              src={img.src}
                              alt={img.alt}
                              loading="lazy"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              onError={(e) => handleMediaImgError(e.currentTarget, img.src)}
                              className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                            />
                          </div>
                        )}
                        <div className="space-y-2">
                          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#B91C1C] dark:text-[#F87171] block">
                            {a.source_name} • {formatDate(a.published_at)}
                          </span>
                          <h3 className="font-display text-xl font-extrabold leading-snug text-charcoal group-hover:text-[#B91C1C] dark:group-hover:text-[#F87171] transition-colors">
                            {a.title}
                          </h3>
                          {a.summary && (
                            <p className="font-serif text-[15px] text-muted line-clamp-3 leading-relaxed">
                              {a.summary}
                            </p>
                          )}
                        </div>
                        {!img && (
                          <span className="inline-flex items-center gap-1 pt-2 border-t border-ivory-border font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-charcoal group-hover:text-[#B91C1C] dark:group-hover:text-[#F87171]">
                            <span>{t.news.readFullStory}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </a>
                    );
                  })}
                </div>
              </div>

              <aside className="lg:col-span-4 lg:border-l lg:border-ivory-border lg:pl-8 space-y-4">
                <div className="border-b editorial-rule pb-2">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-charcoal">
                    {lang === "od" ? "ସର୍ବଶେଷ" : "THE LATEST"}
                  </span>
                </div>
                <div className="divide-y divide-ivory-border">
                  {latestArticles.map((a) => (
                    <a
                      key={a.id}
                      href={a.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group py-4 first:pt-1 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#B91C1C] dark:text-[#F87171]">
                          {a.source_name}
                        </span>
                        <h3 className="font-display text-[17px] font-bold leading-snug text-charcoal group-hover:text-[#B91C1C] dark:group-hover:text-[#F87171] transition-colors">
                          {a.title}
                        </h3>
                        <span className="font-mono text-[10px] uppercase text-muted block">
                          {formatDate(a.published_at)}
                        </span>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-muted group-hover:text-[#B91C1C] shrink-0 mt-1" />
                    </a>
                  ))}
                </div>
              </aside>
            </section>
          )}

          {/* Remaining Odia News Grid */}
          {remainingArticles.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-0 divide-y divide-ivory-border border-b border-ivory-border">
              {remainingArticles.map((a) => (
                <a
                  key={a.id}
                  href={a.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group py-5 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em]">
                      <span className="font-bold text-[#B91C1C] dark:text-[#F87171]">
                        {a.source_name}
                      </span>
                      <span className="text-muted">•</span>
                      <span className="text-muted">{formatDate(a.published_at)}</span>
                      {a.district_slug && (
                        <>
                          <span className="text-muted">•</span>
                          <span className="text-charcoal/80">
                            {a.district_slug.replace(/-/g, " ")}
                          </span>
                        </>
                      )}
                    </div>

                    <h2 className="font-display text-lg sm:text-xl font-extrabold text-charcoal group-hover:text-[#B91C1C] dark:group-hover:text-[#F87171] transition-colors leading-snug">
                      {a.title}
                    </h2>

                    {a.summary && (
                      <p className="font-serif text-[15px] text-muted line-clamp-2 leading-relaxed">
                        {a.summary}
                      </p>
                    )}
                  </div>

                  <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-charcoal group-hover:text-[#B91C1C] dark:group-hover:text-[#F87171]">
                    <span>{t.news.readFullStory}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </a>
              ))}
            </div>
          )}
        </div>
      )}

      {!loading && articles.length > 0 && (
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="min-h-[40px] border editorial-rule bg-ivory-card px-4 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-charcoal hover:bg-ivory-muted disabled:opacity-40 transition-colors cursor-pointer"
          >
            ← {t.common.previous}
          </button>
          <span className="font-mono text-xs uppercase tracking-[0.1em] text-muted">
            {t.news.pageLabel} {page} {t.news.ofLabel} {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="min-h-[40px] border editorial-rule bg-ivory-card px-4 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-charcoal hover:bg-ivory-muted disabled:opacity-40 transition-colors cursor-pointer"
          >
            {t.common.next} →
          </button>
        </div>
      )}
    </motion.div>
  );
}

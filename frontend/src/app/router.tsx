import { Suspense, lazy, useEffect } from "react";
import { Link, Route, Routes } from "react-router-dom";
import { Card } from "../components/ui/Card.tsx";
import { useLanguage } from "../hooks/useLanguage.tsx";

const loadDashboardPage = () => import("../features/dashboard/DashboardPage.tsx");
const loadCalendarPage = () => import("../features/calendar/CalendarPage.tsx");
const loadFestivalsPage = () => import("../features/festivals/FestivalsPage.tsx");
const loadFestivalDetailPage = () => import("../features/festivals/FestivalDetailPage.tsx");
const loadNewsPage = () => import("../features/news/NewsPage.tsx");
const loadWeatherPage = () => import("../features/weather/WeatherPage.tsx");
const loadUtilitiesPage = () => import("../features/utilities/UtilitiesPage.tsx");

const DashboardPage = lazy(() =>
  loadDashboardPage().then((m) => ({ default: m.DashboardPage }))
);
const CalendarPage = lazy(() =>
  loadCalendarPage().then((m) => ({ default: m.CalendarPage }))
);
const FestivalsPage = lazy(() =>
  loadFestivalsPage().then((m) => ({ default: m.FestivalsPage }))
);
const FestivalDetailPage = lazy(() =>
  loadFestivalDetailPage().then((m) => ({
    default: m.FestivalDetailPage,
  }))
);
const NewsPage = lazy(() =>
  loadNewsPage().then((m) => ({ default: m.NewsPage }))
);
const WeatherPage = lazy(() =>
  loadWeatherPage().then((m) => ({ default: m.WeatherPage }))
);
const UtilitiesPage = lazy(() =>
  loadUtilitiesPage().then((m) => ({ default: m.UtilitiesPage }))
);
const MobileNavDemoPage = lazy(() =>
  import("../features/nav-demo/MobileNavDemoPage.tsx").then((m) => ({
    default: m.MobileNavDemoPage,
  }))
);

function RouteFallback() {
  const { t } = useLanguage();
  return <Card className="py-12 text-center text-sm text-muted">{t.common.loading}</Card>;
}

function NotFoundPage() {
  const { lang, t } = useLanguage();
  return (
    <Card className="py-12 px-6 text-center space-y-4">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-charcoal">
        {lang === "od" ? "ପୃଷ୍ଠା ମିଳିଲା ନାହିଁ" : "Page Not Found"}
      </h1>
      <p className="text-sm text-muted">
        {lang === "od"
          ? "ଆପଣ ଖୋଜୁଥିବା ପୃଷ୍ଠା ଉପଲବ୍ଧ ନାହିଁ।"
          : "The page you requested does not exist."}
      </p>
      <Link
        to="/"
        className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-forest px-5 py-2 text-sm font-semibold text-white dark:text-[#0B1933] hover:opacity-95 transition-opacity"
      >
        {t.nav.home}
      </Link>
    </Card>
  );
}

export function AppRouter() {
  // Prefetch secondary page chunks cleanly during browser idle time
  useEffect(() => {
    const prefetch = () => {
      void Promise.allSettled([
        loadDashboardPage(),
        loadCalendarPage(),
        loadFestivalsPage(),
        loadFestivalDetailPage(),
        loadNewsPage(),
        loadWeatherPage(),
        loadUtilitiesPage(),
      ]);
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === "function") {
      const id = w.requestIdleCallback(prefetch, { timeout: 1500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(prefetch, 700);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/festivals" element={<FestivalsPage />} />
        <Route path="/festivals/:slug" element={<FestivalDetailPage />} />
        <Route path="/news" element={<NewsPage />} />
        <Route path="/weather" element={<WeatherPage />} />
        <Route path="/utilities" element={<UtilitiesPage />} />
        <Route path="/mobile-nav-demo" element={<MobileNavDemoPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}

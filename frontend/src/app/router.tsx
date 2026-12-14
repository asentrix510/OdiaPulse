import { Suspense, lazy } from "react";
import { Route, Routes } from "react-router-dom";
import { Card } from "../components/ui/Card.tsx";
import { useLanguage } from "../hooks/useLanguage.tsx";

const DashboardPage = lazy(() =>
  import("../features/dashboard/DashboardPage.tsx").then((m) => ({ default: m.DashboardPage }))
);
const CalendarPage = lazy(() =>
  import("../features/calendar/CalendarPage.tsx").then((m) => ({ default: m.CalendarPage }))
);
const FestivalsPage = lazy(() =>
  import("../features/festivals/FestivalsPage.tsx").then((m) => ({ default: m.FestivalsPage }))
);
const FestivalDetailPage = lazy(() =>
  import("../features/festivals/FestivalDetailPage.tsx").then((m) => ({
    default: m.FestivalDetailPage,
  }))
);
const NewsPage = lazy(() =>
  import("../features/news/NewsPage.tsx").then((m) => ({ default: m.NewsPage }))
);
const WeatherPage = lazy(() =>
  import("../features/weather/WeatherPage.tsx").then((m) => ({ default: m.WeatherPage }))
);
const UtilitiesPage = lazy(() =>
  import("../features/utilities/UtilitiesPage.tsx").then((m) => ({ default: m.UtilitiesPage }))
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

export function AppRouter() {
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
      </Routes>
    </Suspense>
  );
}

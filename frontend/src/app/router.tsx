import { Route, Routes } from "react-router-dom";
import { Card } from "../components/ui/Card.tsx";
import { CalendarPage } from "../features/calendar/CalendarPage.tsx";
import { DashboardPage } from "../features/dashboard/DashboardPage.tsx";
import { FestivalDetailPage } from "../features/festivals/FestivalDetailPage.tsx";
import { FestivalsPage } from "../features/festivals/FestivalsPage.tsx";
import { NewsPage } from "../features/news/NewsPage.tsx";
import { WeatherPage } from "../features/weather/WeatherPage.tsx";
import { useLanguage } from "../hooks/useLanguage.tsx";
import { useLocality } from "../hooks/useLocality.tsx";

function PhasePlaceholder({ title }: { title: string }) {
  const { pick } = useLanguage();
  const { district } = useLocality();
  return (
    <Card accent="forest" className="max-w-2xl mx-auto mt-6">
      <h1 className="text-2xl font-semibold text-forest">{title}</h1>
      <p className="mt-2 text-sm text-muted">
        Locality: <strong className="text-charcoal">{pick(district.name)}</strong> ({pick(district.headquarters)})
      </p>
    </Card>
  );
}

export function AppRouter() {
  const { t } = useLanguage();

  return (
    <Routes>
      <Route path="/" element={<DashboardPage />} />
      <Route path="/calendar" element={<CalendarPage />} />
      <Route path="/festivals" element={<FestivalsPage />} />
      <Route path="/festivals/:slug" element={<FestivalDetailPage />} />
      <Route path="/news" element={<NewsPage />} />
      <Route path="/weather" element={<WeatherPage />} />
      <Route path="/utilities" element={<PhasePlaceholder title={t.nav.utilities} />} />
    </Routes>
  );
}

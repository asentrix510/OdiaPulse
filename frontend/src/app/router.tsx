import { Route, Routes } from "react-router-dom";
import { CalendarPage } from "../features/calendar/CalendarPage.tsx";
import { DashboardPage } from "../features/dashboard/DashboardPage.tsx";
import { FestivalDetailPage } from "../features/festivals/FestivalDetailPage.tsx";
import { FestivalsPage } from "../features/festivals/FestivalsPage.tsx";
import { NewsPage } from "../features/news/NewsPage.tsx";
import { UtilitiesPage } from "../features/utilities/UtilitiesPage.tsx";
import { WeatherPage } from "../features/weather/WeatherPage.tsx";

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<DashboardPage />} />
      <Route path="/calendar" element={<CalendarPage />} />
      <Route path="/festivals" element={<FestivalsPage />} />
      <Route path="/festivals/:slug" element={<FestivalDetailPage />} />
      <Route path="/news" element={<NewsPage />} />
      <Route path="/weather" element={<WeatherPage />} />
      <Route path="/utilities" element={<UtilitiesPage />} />
    </Routes>
  );
}

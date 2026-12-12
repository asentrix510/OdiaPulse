import { useEffect, useMemo, useState } from "react";
import { CalendarDays, WifiOff } from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { useLocality } from "../../hooks/useLocality.tsx";
import {
  getCachedDayPanjika,
  getCachedMonthCalendar,
  getCachedYearCalendar,
} from "../../services/calendarCache.ts";
import type {
  AnnualCalendarResponse,
  DailyPanjikaResponse,
  MonthlyCalendarResponse,
} from "../../types/api.ts";
import { Badge } from "../../components/ui/Badge.tsx";
import { Card } from "../../components/ui/Card.tsx";
import { AnnualOverview } from "./AnnualOverview.tsx";
import { DailyPanjikaPage } from "./DailyPanjikaPage.tsx";
import { MonthlyGrid } from "./MonthlyGrid.tsx";

type CalendarMode = "monthly" | "daily" | "annual";

function getTodayIsoIST(): string {
  const now = new Date();
  const istMs = now.getTime() + 5.5 * 60 * 60 * 1000;
  return new Date(istMs).toISOString().slice(0, 10);
}

function shiftDateIso(iso: string, deltaDays: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return dt.toISOString().slice(0, 10);
}

export function CalendarPage() {
  const { t } = useLanguage();
  const { districtSlug } = useLocality();
  const todayIso = useMemo(() => getTodayIsoIST(), []);

  const [mode, setMode] = useState<CalendarMode>("monthly");
  const [selectedDate, setSelectedDate] = useState<string>(todayIso);
  const [direction, setDirection] = useState<number>(1);
  const [viewYear, setViewYear] = useState<number>(() => Number(todayIso.slice(0, 4)));
  const [viewMonth, setViewMonth] = useState<number>(() => Number(todayIso.slice(5, 7)));

  const [monthData, setMonthData] = useState<MonthlyCalendarResponse | null>(null);
  const [dayData, setDayData] = useState<DailyPanjikaResponse | null>(null);
  const [yearData, setYearData] = useState<AnnualCalendarResponse | null>(null);
  const [offlineUsed, setOfflineUsed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load Monthly Grid
  useEffect(() => {
    if (mode !== "monthly") return;
    let active = true;
    setLoading(true);
    setError(null);
    getCachedMonthCalendar(viewYear, viewMonth, districtSlug)
      .then((res) => {
        if (!active) return;
        setMonthData(res.data);
        setOfflineUsed(res.fromOfflineCache);
      })
      .catch(() => {
        if (active) setError("Could not load monthly Odia calendar. Ensure backend is running.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [mode, viewYear, viewMonth, districtSlug]);

  // Load Daily Panjika
  useEffect(() => {
    if (mode !== "daily") return;
    let active = true;
    setLoading(true);
    setError(null);
    getCachedDayPanjika(selectedDate, districtSlug)
      .then((res) => {
        if (!active) return;
        setDayData(res.data);
        setOfflineUsed(res.fromOfflineCache);
      })
      .catch(() => {
        if (active) setError("Could not load daily Panjika. Ensure backend is running.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [mode, selectedDate, districtSlug]);

  // Load Annual Calendar
  useEffect(() => {
    if (mode !== "annual") return;
    let active = true;
    setLoading(true);
    setError(null);
    getCachedYearCalendar(viewYear, districtSlug)
      .then((res) => {
        if (!active) return;
        setYearData(res.data);
        setOfflineUsed(res.fromOfflineCache);
      })
      .catch(() => {
        if (active) setError("Could not load annual calendar. Ensure backend is running.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [mode, viewYear, districtSlug]);

  function handleJumpToday() {
    setDirection(todayIso >= selectedDate ? 1 : -1);
    setSelectedDate(todayIso);
    setViewYear(Number(todayIso.slice(0, 4)));
    setViewMonth(Number(todayIso.slice(5, 7)));
  }

  function handlePrevMonth() {
    if (viewMonth === 1) {
      setViewYear((y) => y - 1);
      setViewMonth(12);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function handleNextMonth() {
    if (viewMonth === 12) {
      setViewYear((y) => y + 1);
      setViewMonth(1);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  return (
    <div className="space-y-5">
      {/* Calendar toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <CalendarDays className="h-6 w-6 text-forest" />
          <h1 className="text-2xl sm:text-3xl font-bold text-charcoal">{t.nav.calendar}</h1>
          {offlineUsed && (
            <Badge variant="saffron">
              <WifiOff className="h-3 w-3" /> {t.common.offlineNotice}
            </Badge>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            aria-label="Jump to date"
            value={selectedDate}
            onChange={(e) => {
              const val = e.target.value;
              if (!val) return;
              setDirection(val >= selectedDate ? 1 : -1);
              setSelectedDate(val);
              setViewYear(Number(val.slice(0, 4)));
              setViewMonth(Number(val.slice(5, 7)));
              setMode("daily");
            }}
            className="rounded-full border border-ivory-border bg-ivory-card px-3 py-1.5 text-xs text-charcoal focus:outline-none focus:border-forest"
          />

          <div className="inline-flex rounded-full border border-ivory-border bg-ivory-card p-1">
            {(
              [
                ["monthly", t.calendar.monthlyView],
                ["daily", t.calendar.dailyView],
                ["annual", t.calendar.annualView],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setMode(key)}
                className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  mode === key
                    ? "bg-forest text-white"
                    : "text-muted hover:text-charcoal"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <Card accent="terracotta">
          <p className="text-sm text-terracotta">{error}</p>
        </Card>
      )}

      {loading && !error && (
        <Card className="py-12 text-center text-sm text-muted">{t.common.loading}</Card>
      )}

      {!loading && !error && mode === "monthly" && monthData && (
        <MonthlyGrid
          calendar={monthData}
          selectedDate={selectedDate}
          todayIso={todayIso}
          onSelectDate={(iso) => {
            setDirection(iso >= selectedDate ? 1 : -1);
            setSelectedDate(iso);
            setMode("daily");
          }}
          onPrevMonth={handlePrevMonth}
          onNextMonth={handleNextMonth}
          onJumpToday={handleJumpToday}
        />
      )}

      {!loading && !error && mode === "daily" && dayData && (
        <DailyPanjikaPage
          panjika={dayData}
          direction={direction}
          onPrevDay={() => {
            setDirection(-1);
            const prev = shiftDateIso(selectedDate, -1);
            setSelectedDate(prev);
            setViewYear(Number(prev.slice(0, 4)));
            setViewMonth(Number(prev.slice(5, 7)));
          }}
          onNextDay={() => {
            setDirection(1);
            const next = shiftDateIso(selectedDate, 1);
            setSelectedDate(next);
            setViewYear(Number(next.slice(0, 4)));
            setViewMonth(Number(next.slice(5, 7)));
          }}
          onJumpToday={handleJumpToday}
        />
      )}

      {!loading && !error && mode === "annual" && yearData && (
        <AnnualOverview
          annual={yearData}
          onChangeYear={(y) => setViewYear(y)}
          onSelectMonth={(m) => {
            setViewMonth(m);
            setMode("monthly");
          }}
          onSelectDate={(iso) => {
            setDirection(iso >= selectedDate ? 1 : -1);
            setSelectedDate(iso);
            setViewYear(Number(iso.slice(0, 4)));
            setViewMonth(Number(iso.slice(5, 7)));
            setMode("daily");
          }}
        />
      )}
    </div>
  );
}

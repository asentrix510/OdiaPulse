import { useEffect, useMemo, useState } from "react";
import { CalendarDays, WifiOff } from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { useLocality } from "../../hooks/useLocality.tsx";
import { useTheme } from "../../hooks/useTheme.tsx";
import {
  getCachedDayPanjika,
  getCachedMonthCalendar,
  getCachedYearCalendar,
  peekCachedDayPanjika,
  peekCachedMonthCalendar,
  peekCachedYearCalendar,
} from "../../services/calendarCache.ts";
import type {
  AnnualCalendarResponse,
  DailyPanjikaResponse,
  MonthlyCalendarResponse,
} from "../../types/api.ts";
import { Badge } from "../../components/ui/Badge.tsx";
import { Card } from "../../components/ui/Card.tsx";
import RubberSegment from "../../components/ui/RubberSegment.tsx";
import { PageSkeleton } from "../../components/ui/Skeleton.tsx";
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
  const { lang, t } = useLanguage();
  const { districtSlug } = useLocality();
  const { theme } = useTheme();
  const todayIso = useMemo(() => getTodayIsoIST(), []);

  const [mode, setMode] = useState<CalendarMode>("monthly");
  const [selectedDate, setSelectedDate] = useState<string>(todayIso);
  const [direction, setDirection] = useState<number>(1);
  const [viewYear, setViewYear] = useState<number>(() => Number(todayIso.slice(0, 4)));
  const [viewMonth, setViewMonth] = useState<number>(() => Number(todayIso.slice(5, 7)));

  const [monthData, setMonthData] = useState<MonthlyCalendarResponse | null>(() =>
    peekCachedMonthCalendar(Number(todayIso.slice(0, 4)), Number(todayIso.slice(5, 7)), districtSlug)
  );
  const [dayData, setDayData] = useState<DailyPanjikaResponse | null>(() =>
    peekCachedDayPanjika(todayIso, districtSlug)
  );
  const [yearData, setYearData] = useState<AnnualCalendarResponse | null>(() =>
    peekCachedYearCalendar(Number(todayIso.slice(0, 4)), districtSlug)
  );
  const [offlineUsed, setOfflineUsed] = useState(false);
  const [loading, setLoading] = useState(
    () => !peekCachedMonthCalendar(Number(todayIso.slice(0, 4)), Number(todayIso.slice(5, 7)), districtSlug)
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (mode !== "monthly") return;
    const hit = peekCachedMonthCalendar(viewYear, viewMonth, districtSlug);
    if (hit) {
      setMonthData(hit);
      setLoading(false);
      setError(null);
      return;
    }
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
        if (active)
          setError(
            lang === "od"
              ? "ମାସିକ ଓଡ଼ିଆ କ୍ୟାଲେଣ୍ଡର ଲୋଡ୍ ହୋଇପାରିଲା ନାହିଁ। ଦୟାକରି ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।"
              : "Unable to load monthly Odia calendar right now. Please try again in a moment."
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [mode, viewYear, viewMonth, districtSlug, lang]);

  useEffect(() => {
    if (mode !== "daily") return;
    const hit = peekCachedDayPanjika(selectedDate, districtSlug);
    if (hit) {
      setDayData(hit);
      setLoading(false);
      setError(null);
      return;
    }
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
        if (active)
          setError(
            lang === "od"
              ? "ଦୈନିକ ପାଞ୍ଜି ଲୋଡ୍ ହୋଇପାରିଲା ନାହିଁ। ଦୟାକରି ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।"
              : "Unable to load daily Panjika right now. Please try again in a moment."
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [mode, selectedDate, districtSlug, lang]);

  useEffect(() => {
    if (mode !== "annual") return;
    const hit = peekCachedYearCalendar(viewYear, districtSlug);
    if (hit) {
      setYearData(hit);
      setLoading(false);
      setError(null);
      return;
    }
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
        if (active)
          setError(
            lang === "od"
              ? "ବାର୍ଷିକ କ୍ୟାଲେଣ୍ଡର ଲୋଡ୍ ହୋଇପାରିଲା ନାହିଁ। ଦୟାକରି ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।"
              : "Unable to load annual calendar right now. Please try again in a moment."
          );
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
    <div className="space-y-6">
      <header className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 border-b border-ivory-border pb-4">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-forest">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === "od" ? "ଓଡ଼ିଆ ପାଞ୍ଜି" : "ODIA PANJIKA"}</span>
            </span>
            {offlineUsed && (
              <Badge variant="saffron">
                <WifiOff className="h-3 w-3" /> {t.common.offlineNotice}
              </Badge>
            )}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-charcoal tracking-tight">
            {t.nav.calendar}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <label className="inline-flex items-center gap-2">
            <span className="hidden sm:inline font-label text-xs font-medium text-muted">
              {lang === "od" ? "ତାରିଖକୁ ଯାଆନ୍ତୁ" : "Jump to date"}
            </span>
            <input
              type="date"
              aria-label={lang === "od" ? "ତାରିଖକୁ ଯାଆନ୍ତୁ" : "Jump to date"}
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
              className="min-h-[38px] rounded-full border border-ivory-border bg-ivory-card px-3.5 py-1.5 font-mono text-xs font-medium text-charcoal focus:outline-none focus:border-forest transition-colors"
            />
          </label>

          <RubberSegment
            key={lang}
            items={[
              { value: "monthly", label: t.calendar.monthlyView },
              { value: "daily", label: t.calendar.dailyView },
              { value: "annual", label: t.calendar.annualView },
            ]}
            value={mode}
            onChange={(val) => setMode(val as CalendarMode)}
            trackColor="var(--color-ivory-muted)"
            thumbColor="var(--color-forest)"
            textColor="var(--color-charcoal)"
            activeTextColor={theme === "dark" ? "#0B1933" : "#ffffff"}
            size="md"
            paddingX={12}
            radius={18}
            inset={3}
            equalSlots={false}
            aria-label={lang === "od" ? "କ୍ୟାଲେଣ୍ଡର ଦୃଶ୍ୟ" : "Calendar view mode"}
          />
        </div>
      </header>

      {error && (
        <Card accent="terracotta">
          <p className="text-sm text-terracotta">{error}</p>
        </Card>
      )}

      {loading && !error && <PageSkeleton cards={2} />}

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

import { ChevronLeft, ChevronRight, Moon, Sparkles, Sun } from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import type { MonthlyCalendarResponse } from "../../types/api.ts";
import { Badge } from "../../components/ui/Badge.tsx";
import { Card } from "../../components/ui/Card.tsx";

const WEEKDAY_HEADERS = [
  { en: "Sun", od: "ରବି" },
  { en: "Mon", od: "ସୋମ" },
  { en: "Tue", od: "ମଙ୍ଗଳ" },
  { en: "Wed", od: "ବୁଧ" },
  { en: "Thu", od: "ଗୁରୁ" },
  { en: "Fri", od: "ଶୁକ୍ର" },
  { en: "Sat", od: "ଶନି" },
];

const GREGORIAN_MONTHS = [
  { en: "January", od: "ଜାନୁଆରୀ" },
  { en: "February", od: "ଫେବୃଆରୀ" },
  { en: "March", od: "ମାର୍ଚ୍ଚ" },
  { en: "April", od: "ଏପ୍ରିଲ" },
  { en: "May", od: "ମଇ" },
  { en: "June", od: "ଜୁନ" },
  { en: "July", od: "ଜୁଲାଇ" },
  { en: "August", od: "ଅଗଷ୍ଟ" },
  { en: "September", od: "ସେପ୍ଟେମ୍ବର" },
  { en: "October", od: "ଅକ୍ଟୋବର" },
  { en: "November", od: "ନଭେମ୍ବର" },
  { en: "December", od: "ଡିସେମ୍ବର" },
];

interface MonthlyGridProps {
  calendar: MonthlyCalendarResponse;
  selectedDate: string;
  todayIso: string;
  onSelectDate: (isoDate: string) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onJumpToday: () => void;
}

export function MonthlyGrid({
  calendar,
  selectedDate,
  todayIso,
  onSelectDate,
  onPrevMonth,
  onNextMonth,
  onJumpToday,
}: MonthlyGridProps) {
  const { lang, t, pick } = useLanguage();

  const firstDay = calendar.days[0];
  // Backend weekday_index is Mon=0..Sun=6; convert to Sunday-first grid (Sun=0..Sat=6)
  const leadingBlanks = firstDay ? (firstDay.weekday_index + 1) % 7 : 0;
  const gMonth = GREGORIAN_MONTHS[calendar.month - 1];
  const odiaSpan = calendar.odia_months_spanned.map((m) => pick(m)).join(" – ");

  return (
    <Card accent="forest" className="p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-ivory-border">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-charcoal">
            {pick(gMonth)} {calendar.year}
          </h2>
          <p className="text-xs sm:text-sm text-muted mt-0.5">
            {odiaSpan} • {t.calendar.odiaYear} {calendar.odia_sal}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onJumpToday}
            className="rounded-full border border-ivory-border bg-ivory px-3 py-1.5 text-xs font-medium text-forest hover:bg-forest-soft transition-colors cursor-pointer"
          >
            {t.common.today}
          </button>
          <button
            type="button"
            onClick={onPrevMonth}
            aria-label={t.common.previous}
            className="rounded-full border border-ivory-border bg-ivory p-2 text-charcoal hover:bg-ivory-muted transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onNextMonth}
            aria-label={t.common.next}
            className="rounded-full border border-ivory-border bg-ivory p-2 text-charcoal hover:bg-ivory-muted transition-colors cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-2 py-3 text-[11px] text-muted">
        <Badge variant="saffron">
          <Sun className="h-3 w-3" /> Purnima
        </Badge>
        <Badge variant="neutral">
          <Moon className="h-3 w-3" /> Amavasya
        </Badge>
        <Badge variant="forest">Ekadashi</Badge>
        <Badge variant="terracotta">
          <Sparkles className="h-3 w-3" /> Festival / Sankranti
        </Badge>
      </div>

      {/* Weekday header */}
      <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center text-xs font-semibold text-muted pb-2">
        {WEEKDAY_HEADERS.map((w, idx) => (
          <div key={w.en} className={idx === 0 ? "text-terracotta" : ""}>
            {pick(w)}
          </div>
        ))}
      </div>

      {/* Calendar days */}
      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {Array.from({ length: leadingBlanks }).map((_, i) => (
          <div key={`blank-${i}`} className="min-h-[72px] sm:min-h-[96px] rounded-xl bg-ivory/40" />
        ))}

        {calendar.days.map((d) => {
          const isToday = d.gregorian_date === todayIso;
          const isSelected = d.gregorian_date === selectedDate;
          const hasFestival = d.festivals.length > 0;

          return (
            <button
              key={d.gregorian_date}
              type="button"
              onClick={() => onSelectDate(d.gregorian_date)}
              className={`group text-left min-h-[72px] sm:min-h-[96px] rounded-xl border p-1.5 sm:p-2 flex flex-col justify-between transition-all cursor-pointer ${
                isSelected
                  ? "border-forest bg-forest-soft ring-2 ring-forest/25"
                  : isToday
                  ? "border-saffron bg-saffron-soft/60"
                  : hasFestival
                  ? "border-terracotta/30 bg-terracotta-soft/25 hover:border-terracotta"
                  : "border-ivory-border bg-ivory/60 hover:bg-ivory-muted"
              }`}
            >
              <div className="flex items-start justify-between gap-1 w-full">
                <span
                  className={`text-sm sm:text-base font-bold leading-none ${
                    d.weekday_index === 6
                      ? "text-terracotta"
                      : isSelected
                      ? "text-forest"
                      : "text-charcoal"
                  }`}
                >
                  {d.day}
                </span>
                <span className="text-[10px] font-medium text-muted leading-none">
                  {lang === "od" ? d.odia_solar_day_od : d.odia_solar_day}
                </span>
              </div>

              <div className="mt-1 space-y-0.5">
                <div className="text-[10px] leading-tight text-muted truncate">
                  {pick(d.tithi)}
                </div>

                <div className="flex flex-wrap items-center gap-1 pt-0.5">
                  {d.is_purnima && (
                    <span
                      title="Purnima"
                      className="inline-block h-2 w-2 rounded-full bg-saffron"
                    />
                  )}
                  {d.is_amavasya && (
                    <span
                      title="Amavasya"
                      className="inline-block h-2 w-2 rounded-full bg-charcoal"
                    />
                  )}
                  {d.is_ekadashi && (
                    <span
                      title="Ekadashi"
                      className="inline-block h-2 w-2 rounded-full bg-forest"
                    />
                  )}
                  {d.is_sankranti && (
                    <span
                      title="Sankranti"
                      className="inline-block h-2 w-2 rounded-full bg-terracotta"
                    />
                  )}
                  {hasFestival && (
                    <span className="hidden sm:inline-block text-[10px] font-medium text-terracotta truncate max-w-full">
                      {pick(d.festivals[0].name)}
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </Card>
  );
}

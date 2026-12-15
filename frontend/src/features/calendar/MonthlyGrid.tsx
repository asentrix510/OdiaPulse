import { ChevronLeft, ChevronRight, Moon, Sparkles, Sun } from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import type { MonthlyCalendarResponse } from "../../types/api.ts";
import { Badge } from "../../components/ui/Badge.tsx";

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
  const totalCells = leadingBlanks + calendar.days.length;
  const trailingBlanks = (7 - (totalCells % 7)) % 7;
  const gMonth = GREGORIAN_MONTHS[calendar.month - 1];
  const odiaSpan = calendar.odia_months_spanned.map((m) => pick(m)).join(" – ");

  return (
    <section className="space-y-4">
      {/* Month & Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-charcoal tracking-tight">
            {pick(gMonth)} {calendar.year}
          </h2>
          <p className="font-label text-xs sm:text-sm text-muted mt-0.5">
            {odiaSpan} • {t.calendar.odiaYear} {calendar.odia_sal}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onJumpToday}
            className="rounded-full bg-forest-soft px-4 py-2 text-xs font-semibold text-forest hover:bg-forest hover:text-white dark:hover:text-[#0B1933] transition-colors cursor-pointer"
          >
            {t.common.today}
          </button>
          <button
            type="button"
            onClick={onPrevMonth}
            aria-label={t.common.previous}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ivory-border bg-ivory-card text-charcoal hover:bg-ivory-muted transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onNextMonth}
            aria-label={t.common.next}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ivory-border bg-ivory-card text-charcoal hover:bg-ivory-muted transition-colors cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Flush Editorial Calendar Table */}
      <div className="rounded-3xl border border-ivory-border bg-ivory-card overflow-hidden shadow-[0_4px_20px_-6px_rgba(15,23,42,0.06)]">
        {/* Weekday Header Row */}
        <div className="grid grid-cols-7 bg-ivory-muted border-b border-ivory-border">
          {WEEKDAY_HEADERS.map((w, idx) => (
            <div
              key={w.en}
              className={`py-2.5 px-1 text-center font-label text-[11px] font-semibold uppercase tracking-wider ${
                idx === 0 ? "text-terracotta" : "text-muted"
              }`}
            >
              {pick(w)}
            </div>
          ))}
        </div>

        {/* Calendar Grid Cells */}
        <div className="grid grid-cols-7">
          {Array.from({ length: leadingBlanks }).map((_, i) => (
            <div
              key={`blank-lead-${i}`}
              className="min-h-[84px] sm:min-h-[108px] bg-ivory/60 border-b border-r border-ivory-border [&:nth-child(7n)]:border-r-0 [&:nth-last-child(-n+7)]:border-b-0"
            />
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
                aria-pressed={isSelected}
                className={`group relative text-left min-h-[84px] sm:min-h-[108px] p-2 sm:p-2.5 border-b border-r border-ivory-border [&:nth-child(7n)]:border-r-0 [&:nth-last-child(-n+7)]:border-b-0 flex flex-col justify-between transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-forest ${
                  isSelected
                    ? "bg-forest-soft/90 ring-2 ring-inset ring-forest/45"
                    : isToday
                    ? "bg-saffron-soft/45 hover:bg-saffron-soft/70"
                    : hasFestival
                    ? "bg-terracotta-soft/20 hover:bg-terracotta-soft/35"
                    : "bg-ivory-card hover:bg-ivory-muted/70"
                }`}
              >
                <div className="flex items-start justify-between gap-1 w-full">
                  <span
                    className={`text-sm sm:text-base font-bold tabular-nums leading-none ${
                      d.weekday_index === 6
                        ? "text-terracotta"
                        : isSelected
                        ? "text-forest"
                        : "text-charcoal"
                    }`}
                  >
                    {d.day}
                  </span>
                  <span className="font-mono text-[11px] sm:text-xs font-medium text-muted leading-none">
                    {lang === "od" ? d.odia_solar_day_od : d.odia_solar_day}
                  </span>
                </div>

                <div className="mt-1.5 space-y-1 min-w-0 w-full">
                  <div className="text-[10px] sm:text-[11px] leading-tight text-muted truncate">
                    {pick(d.tithi)}
                  </div>

                  {(d.is_purnima || d.is_amavasya || d.is_ekadashi || d.is_sankranti || hasFestival) && (
                    <div className="flex flex-wrap items-center gap-1 pt-0.5 min-w-0">
                      {d.is_purnima && (
                        <span
                          title="Purnima"
                          className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#8C5B10] dark:text-saffron"
                        >
                          <span className="inline-block h-1.5 w-1.5 rounded-full bg-saffron shrink-0" />
                          <span className="hidden sm:inline">{lang === "od" ? "ପୂର୍ଣ୍ଣିମା" : "Purnima"}</span>
                        </span>
                      )}
                      {d.is_amavasya && (
                        <span
                          title="Amavasya"
                          className="inline-flex items-center gap-1 text-[10px] font-semibold text-charcoal/80"
                        >
                          <span className="inline-block h-1.5 w-1.5 rounded-full bg-charcoal shrink-0" />
                          <span className="hidden sm:inline">{lang === "od" ? "ଅମାବାସ୍ୟା" : "Amavasya"}</span>
                        </span>
                      )}
                      {d.is_ekadashi && !d.is_purnima && !d.is_amavasya && (
                        <span
                          title="Ekadashi"
                          className="inline-flex items-center gap-1 text-[10px] font-semibold text-forest"
                        >
                          <span className="inline-block h-1.5 w-1.5 rounded-full bg-forest shrink-0" />
                          <span className="hidden sm:inline">{lang === "od" ? "ଏକାଦଶୀ" : "Ekadashi"}</span>
                        </span>
                      )}
                      {d.is_sankranti && (
                        <span
                          title="Sankranti"
                          className="inline-flex items-center gap-1 text-[10px] font-semibold text-terracotta"
                        >
                          <span className="inline-block h-1.5 w-1.5 rounded-full bg-terracotta shrink-0" />
                          {!hasFestival && (
                            <span className="hidden sm:inline">{lang === "od" ? "ସଂକ୍ରାନ୍ତି" : "Sankranti"}</span>
                          )}
                        </span>
                      )}
                      {hasFestival && (
                        <span className="block w-full text-[10px] sm:text-[11px] font-semibold text-terracotta truncate leading-tight">
                          {pick(d.festivals[0].name)}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </button>
            );
          })}

          {Array.from({ length: trailingBlanks }).map((_, i) => (
            <div
              key={`blank-trail-${i}`}
              className="min-h-[84px] sm:min-h-[108px] bg-ivory/60 border-b border-r border-ivory-border [&:nth-child(7n)]:border-r-0 [&:nth-last-child(-n+7)]:border-b-0"
            />
          ))}
        </div>
      </div>

      {/* Compact Legend */}
      <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-muted">
        <Badge variant="saffron">
          <Sun className="h-3 w-3" /> {lang === "od" ? "ପୂର୍ଣ୍ଣିମା" : "Purnima"}
        </Badge>
        <Badge variant="neutral">
          <Moon className="h-3 w-3" /> {lang === "od" ? "ଅମାବାସ୍ୟା" : "Amavasya"}
        </Badge>
        <Badge variant="forest">{lang === "od" ? "ଏକାଦଶୀ" : "Ekadashi"}</Badge>
        <Badge variant="terracotta">
          <Sparkles className="h-3 w-3" />{" "}
          {lang === "od" ? "ପର୍ବ / ସଂକ୍ରାନ୍ତି" : "Festival / Sankranti"}
        </Badge>
      </div>
    </section>
  );
}

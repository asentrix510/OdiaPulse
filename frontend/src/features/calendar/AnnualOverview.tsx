import { ChevronLeft, ChevronRight, Moon, Sparkles } from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import type { AnnualCalendarResponse } from "../../types/api.ts";
import { Card } from "../../components/ui/Card.tsx";

interface AnnualOverviewProps {
  annual: AnnualCalendarResponse;
  onSelectMonth: (month: number) => void;
  onSelectDate: (isoDate: string) => void;
  onChangeYear: (year: number) => void;
}

const GREGORIAN_MONTHS_OD = [
  "ଜାନୁଆରୀ",
  "ଫେବୃଆରୀ",
  "ମାର୍ଚ୍ଚ",
  "ଏପ୍ରିଲ",
  "ମଇ",
  "ଜୁନ",
  "ଜୁଲାଇ",
  "ଅଗଷ୍ଟ",
  "ସେପ୍ଟେମ୍ବର",
  "ଅକ୍ଟୋବର",
  "ନଭେମ୍ବର",
  "ଡିସେମ୍ବର",
];

export function AnnualOverview({
  annual,
  onSelectMonth,
  onSelectDate,
  onChangeYear,
}: AnnualOverviewProps) {
  const { lang, t, pick } = useLanguage();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ivory-border pb-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-charcoal tracking-tight">
            {annual.year}
          </h2>
          <p className="font-label text-xs sm:text-sm text-muted mt-0.5">
            {t.calendar.odiaYear} {annual.odia_sal_range}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChangeYear(annual.year - 1)}
            aria-label={t.common.previous}
            className="inline-flex items-center gap-1 rounded-full border border-ivory-border bg-ivory-card px-3.5 py-2 font-mono text-xs font-semibold text-charcoal hover:bg-ivory-muted transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>{annual.year - 1}</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeYear(annual.year + 1)}
            aria-label={t.common.next}
            className="inline-flex items-center gap-1 rounded-full border border-ivory-border bg-ivory-card px-3.5 py-2 font-mono text-xs font-semibold text-charcoal hover:bg-ivory-muted transition-colors cursor-pointer"
          >
            <span>{annual.year + 1}</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {annual.months.map((m) => (
          <Card key={m.month} className="p-4 sm:p-5 flex flex-col justify-between gap-3">
            <div>
              <button
                type="button"
                onClick={() => onSelectMonth(m.month)}
                className="text-left w-full group cursor-pointer"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-charcoal group-hover:text-forest transition-colors">
                    {lang === "od"
                      ? (GREGORIAN_MONTHS_OD[m.month - 1] ?? m.month_name_en)
                      : m.month_name_en}
                  </h3>
                  <span className="text-[11px] font-semibold text-forest shrink-0">
                    {m.odia_months_spanned.map((om) => pick(om)).join(" / ")}
                  </span>
                </div>
              </button>

              <div className="mt-3 space-y-1.5">
                {m.major_festivals.length === 0 ? (
                  <p className="text-xs text-muted italic">
                    {lang === "od" ? "ନିୟମିତ ଚାନ୍ଦ୍ର ବ୍ରତ" : "Regular lunar observances"}
                  </p>
                ) : (
                  m.major_festivals.slice(0, 4).map((f) => (
                    <button
                      key={`${f.slug}-${f.date}`}
                      type="button"
                      onClick={() => onSelectDate(f.date)}
                      className="w-full flex items-center justify-between text-left text-xs rounded-xl px-2.5 py-1.5 hover:bg-ivory-muted transition-colors cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1.5 font-semibold text-terracotta truncate">
                        <Sparkles className="h-3 w-3 shrink-0" />
                        <span className="truncate">{pick(f.name)}</span>
                      </span>
                      <span className="font-mono text-xs text-muted shrink-0 ml-2">
                        {f.date.slice(5)}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>

            <div className="pt-2.5 border-t border-ivory-border flex items-center justify-between font-mono text-xs text-muted">
              <span className="inline-flex items-center gap-1">
                <Moon className="h-3 w-3 text-saffron shrink-0" />
                {lang === "od" ? "ପୂର୍ଣ୍ଣିମା" : "Purnima"}:{" "}
                {m.purnima_dates.map((d) => d.slice(8)).join(", ") || "--"}
              </span>
              <span>
                {lang === "od" ? "ଅମାବାସ୍ୟା" : "Amavasya"}:{" "}
                {m.amavasya_dates.map((d) => d.slice(8)).join(", ") || "--"}
              </span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

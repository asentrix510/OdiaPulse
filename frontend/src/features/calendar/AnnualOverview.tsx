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

export function AnnualOverview({
  annual,
  onSelectMonth,
  onSelectDate,
  onChangeYear,
}: AnnualOverviewProps) {
  const { t, pick } = useLanguage();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-charcoal">{annual.year}</h2>
          <p className="text-xs text-muted">
            {t.calendar.odiaYear} {annual.odia_sal_range}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChangeYear(annual.year - 1)}
            aria-label={t.common.previous}
            className="rounded-full border border-ivory-border bg-ivory-card p-2 hover:bg-ivory-muted cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onChangeYear(annual.year + 1)}
            aria-label={t.common.next}
            className="rounded-full border border-ivory-border bg-ivory-card p-2 hover:bg-ivory-muted cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {annual.months.map((m) => (
          <Card key={m.month} className="flex flex-col justify-between gap-3">
            <div>
              <button
                type="button"
                onClick={() => onSelectMonth(m.month)}
                className="text-left w-full group cursor-pointer"
              >
                <div className="flex items-baseline justify-between">
                  <h3 className="text-lg font-semibold text-forest group-hover:underline">
                    {m.month_name_en}
                  </h3>
                  <span className="text-[11px] text-muted">
                    {m.odia_months_spanned.map((om) => pick(om)).join(" / ")}
                  </span>
                </div>
              </button>

              <div className="mt-3 space-y-1.5">
                {m.major_festivals.length === 0 ? (
                  <p className="text-xs text-muted italic">Regular lunar observances</p>
                ) : (
                  m.major_festivals.slice(0, 4).map((f) => (
                    <button
                      key={`${f.slug}-${f.date}`}
                      type="button"
                      onClick={() => onSelectDate(f.date)}
                      className="w-full flex items-center justify-between text-left text-xs rounded-lg px-2 py-1 hover:bg-ivory-muted transition-colors cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1.5 font-medium text-charcoal truncate">
                        <Sparkles className="h-3 w-3 text-terracotta shrink-0" />
                        <span className="truncate">{pick(f.name)}</span>
                      </span>
                      <span className="text-muted shrink-0 ml-2">{f.date.slice(5)}</span>
                    </button>
                  ))
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-ivory-border flex items-center justify-between text-[11px] text-muted">
              <span className="inline-flex items-center gap-1">
                <Moon className="h-3 w-3 text-saffron" />
                Purnima: {m.purnima_dates.map((d) => d.slice(8)).join(", ") || "—"}
              </span>
              <span>
                Amavasya: {m.amavasya_dates.map((d) => d.slice(8)).join(", ") || "—"}
              </span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

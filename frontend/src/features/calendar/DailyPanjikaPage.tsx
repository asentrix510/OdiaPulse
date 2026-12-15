import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Clock, Moon, Sparkles, Sun, Sunrise, Sunset } from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import type { DailyPanjikaResponse } from "../../types/api.ts";
import { Badge } from "../../components/ui/Badge.tsx";
import { Card } from "../../components/ui/Card.tsx";

interface DailyPanjikaPageProps {
  panjika: DailyPanjikaResponse;
  direction: number; // +1 forward, -1 backward
  onPrevDay: () => void;
  onNextDay: () => void;
  onJumpToday: () => void;
}

export function DailyPanjikaPage({
  panjika,
  direction,
  onPrevDay,
  onNextDay,
  onJumpToday,
}: DailyPanjikaPageProps) {
  const { lang, t, pick } = useLanguage();

  const variants = {
    enter: (dir: number) => ({
      opacity: 0,
      x: dir > 0 ? 48 : -48,
      rotateY: dir > 0 ? 10 : -10,
    }),
    center: {
      opacity: 1,
      x: 0,
      rotateY: 0,
    },
    exit: (dir: number) => ({
      opacity: 0,
      x: dir > 0 ? -48 : 48,
      rotateY: dir > 0 ? -10 : 10,
    }),
  };

  return (
    <div className="space-y-4" style={{ perspective: "1200px" }}>
      {/* Top day-turning controls */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onPrevDay}
          className="inline-flex items-center gap-1.5 rounded-full border border-ivory-border bg-ivory-card px-4 py-2 text-xs sm:text-sm font-medium text-charcoal hover:bg-ivory-muted transition-colors cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>{t.common.previous}</span>
        </button>

        <button
          type="button"
          onClick={onJumpToday}
          className="rounded-full bg-forest-soft px-4 py-2 text-xs font-semibold text-forest hover:bg-forest hover:text-white dark:hover:text-[#0B1933] transition-colors cursor-pointer"
        >
          {t.calendar.jumpToToday}
        </button>

        <button
          type="button"
          onClick={onNextDay}
          className="inline-flex items-center gap-1.5 rounded-full border border-ivory-border bg-ivory-card px-4 py-2 text-xs sm:text-sm font-medium text-charcoal hover:bg-ivory-muted transition-colors cursor-pointer"
        >
          <span>{t.common.next}</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Animated calendar leaf */}
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={panjika.gregorian_date}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.28, ease: "easeOut" }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.2}
          onDragEnd={(_, info) => {
            if (info.offset.x < -60) onNextDay();
            else if (info.offset.x > 60) onPrevDay();
          }}
        >
          <Card accent="forest" className="p-5 sm:p-7 space-y-6">
            {/* Editorial Leaf Header */}
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 border-b border-ivory-border pb-5">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-forest">
                    {panjika.gregorian_date} •{" "}
                    {lang === "od" ? panjika.odia_sal_od : panjika.odia_sal}{" "}
                    {lang === "od" ? "ସାଲ" : "SAL"} ({panjika.shaka_year}{" "}
                    {lang === "od" ? "ଶକାବ୍ଦ" : "SAKA"})
                  </span>
                  <Badge variant="forest">{pick(panjika.district_name)}</Badge>
                  {panjika.is_sankranti && panjika.sankranti_name && (
                    <Badge variant="terracotta">{pick(panjika.sankranti_name)}</Badge>
                  )}
                  {panjika.is_adhika_masa && (
                    <Badge variant="saffron">{t.calendar.adhikaMasa}</Badge>
                  )}
                </div>

                <h2 className="font-display text-2xl sm:text-3xl font-bold text-charcoal tracking-tight">
                  {lang === "od" ? panjika.odia_date.display_od : panjika.odia_date.display_en} •{" "}
                  {pick(panjika.paksha)}
                </h2>
                <p className="text-xs sm:text-sm text-muted">
                  {pick(panjika.weekday)} • {pick(panjika.odia_date.lunar_month)}
                </p>
              </div>

              {(panjika.festivals.length > 0 || panjika.lunar_observances.length > 0) && (
                <div className="flex flex-wrap lg:justify-end gap-2 shrink-0">
                  {panjika.festivals.map((f) => (
                    <Link
                      key={f.slug}
                      to={`/festivals/${f.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-terracotta/25 bg-terracotta-soft px-3.5 py-1.5 text-xs font-semibold text-terracotta hover:bg-terracotta hover:text-white transition-colors"
                    >
                      <Sparkles className="h-3.5 w-3.5 shrink-0" />
                      <span>{pick(f.name)}</span>
                      {f.tithi_window && (
                        <span className="font-mono text-[11px] opacity-85 font-normal">
                          • {pick(f.tithi_window.display)}
                        </span>
                      )}
                    </Link>
                  ))}
                  {panjika.lunar_observances.map((obs) => (
                    <Link
                      key={obs.slug}
                      to={`/festivals/${obs.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-saffron/35 bg-saffron-soft px-3.5 py-1.5 text-xs font-semibold text-[#8C5B10] dark:text-saffron hover:opacity-90 transition-opacity"
                    >
                      <Moon className="h-3.5 w-3.5 shrink-0" />
                      <span>{pick(obs.name)}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Primary 4-column Panchanga Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-2xl border border-ivory-border bg-ivory/75 p-4">
                <div className="font-label text-[11px] font-semibold uppercase tracking-wider text-muted">
                  {t.calendar.tithi}
                </div>
                <div className="text-base font-bold text-forest mt-1">{pick(panjika.tithi)}</div>
                <div className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] text-terracotta">
                  <Clock className="h-3 w-3 shrink-0" />
                  <span>
                    {panjika.tithi_window ? pick(panjika.tithi_window.display) : pick(panjika.paksha)}
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-ivory-border bg-ivory/75 p-4">
                <div className="font-label text-[11px] font-semibold uppercase tracking-wider text-muted">
                  {t.calendar.nakshatra}
                </div>
                <div className="text-base font-semibold text-charcoal mt-1">
                  {pick(panjika.nakshatra)}
                  {lang === "en" && (
                    <span className="ml-1.5 font-odia text-xs font-normal text-muted">
                      ({panjika.nakshatra.od})
                    </span>
                  )}
                </div>
                <div className="font-mono text-[11px] text-muted mt-1">
                  {lang === "od"
                    ? `${panjika.nakshatra_end_ist} ପର୍ଯ୍ୟନ୍ତ`
                    : `till ${panjika.nakshatra_end_ist} IST`}
                </div>
              </div>

              <div className="rounded-2xl border border-ivory-border bg-ivory/75 p-4">
                <div className="font-label text-[11px] font-semibold uppercase tracking-wider text-muted">
                  {t.calendar.yoga} &amp; {t.calendar.karana}
                </div>
                <div className="text-base font-semibold text-charcoal mt-1">
                  {pick(panjika.yoga)}
                </div>
                <div className="text-xs text-muted mt-1">
                  {pick(panjika.karana)} •{" "}
                  <span className="font-mono text-[11px]">
                    {lang === "od"
                      ? `${panjika.yoga_end_ist} ପର୍ଯ୍ୟନ୍ତ`
                      : `till ${panjika.yoga_end_ist}`}
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-ivory-border bg-ivory/75 p-4">
                <div className="font-label text-[11px] font-semibold uppercase tracking-wider text-muted">
                  {t.common.sunrise} / {t.common.sunset}
                </div>
                <div className="font-mono text-base font-semibold text-charcoal tabular-nums mt-1">
                  {panjika.sunrise_ist} – {panjika.sunset_ist}
                </div>
                <div className="text-[11px] text-muted mt-1">
                  {pick(panjika.solar_rashi)} • {pick(panjika.moon_rashi)}
                </div>
              </div>
            </div>

            {/* Tithi transitions during the day */}
            <div className="rounded-2xl border border-ivory-border bg-ivory/60 p-4">
              <div className="text-xs font-semibold text-charcoal mb-2.5 flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-forest" />
                <span>{t.calendar.transitionsToday}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {panjika.tithi_transitions.map((tr) => (
                  <div
                    key={`${tr.index}-${tr.start_ist}`}
                    className="rounded-xl border border-ivory-border bg-ivory-card px-3.5 py-2 text-xs"
                  >
                    <span className="font-semibold text-charcoal">{pick(tr.name)}</span>
                    <span className="font-mono text-[11px] text-muted ml-2">
                      {tr.start_ist} – {tr.end_ist}
                      {lang === "od" ? "" : " IST"}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Sun & Moon Rise/Set */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="flex items-center gap-2.5 rounded-2xl border border-ivory-border bg-ivory/50 p-3.5">
                <Sunrise className="h-4 w-4 text-saffron shrink-0" />
                <div>
                  <div className="text-[11px] text-muted">{t.common.sunrise}</div>
                  <div className="font-mono text-sm font-semibold tabular-nums">
                    {panjika.sunrise_ist}
                    {lang === "od" ? "" : " IST"}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-2xl border border-ivory-border bg-ivory/50 p-3.5">
                <Sunset className="h-4 w-4 text-terracotta shrink-0" />
                <div>
                  <div className="text-[11px] text-muted">{t.common.sunset}</div>
                  <div className="font-mono text-sm font-semibold tabular-nums">
                    {panjika.sunset_ist}
                    {lang === "od" ? "" : " IST"}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-2xl border border-ivory-border bg-ivory/50 p-3.5">
                <Moon className="h-4 w-4 text-forest shrink-0" />
                <div>
                  <div className="text-[11px] text-muted">{t.common.moonrise}</div>
                  <div className="font-mono text-sm font-semibold tabular-nums">
                    {panjika.moonrise_ist
                      ? `${panjika.moonrise_ist}${lang === "od" ? "" : " IST"}`
                      : "--"}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-2xl border border-ivory-border bg-ivory/50 p-3.5">
                <Sun className="h-4 w-4 text-muted shrink-0" />
                <div>
                  <div className="text-[11px] text-muted">{t.common.moonset}</div>
                  <div className="font-mono text-sm font-semibold tabular-nums">
                    {panjika.moonset_ist
                      ? `${panjika.moonset_ist}${lang === "od" ? "" : " IST"}`
                      : "--"}
                  </div>
                </div>
              </div>
            </div>

            {/* Cultural Significance */}
            <div className="rounded-2xl bg-forest-soft/70 border border-forest/15 p-4">
              <div className="text-xs font-semibold text-forest mb-1">
                {t.calendar.significance}
              </div>
              <p className="text-sm text-charcoal leading-relaxed">{pick(panjika.significance)}</p>
              <p className="font-mono text-[11px] text-muted mt-2">{panjika.tradition}</p>
            </div>
          </Card>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

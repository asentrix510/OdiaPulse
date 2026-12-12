import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Bell, BellOff, BellRing, Clock, X } from "lucide-react";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { useNotifications } from "../../hooks/useNotifications.tsx";
import type { NotificationPreferences } from "../../types/api.ts";
import { Badge } from "../ui/Badge.tsx";

interface NotificationDrawerProps {
  open: boolean;
  onClose: () => void;
}

const PREF_LABELS: Array<{
  key: keyof NotificationPreferences;
  en: string;
  od: string;
}> = [
  { key: "tomorrow_festivals", en: "Tomorrow's festivals", od: "ଆସନ୍ତାକାଲିର ପର୍ବ" },
  { key: "purnima", en: "Purnima reminders", od: "ପୂର୍ଣ୍ଣିମା ସ୍ମାରକ" },
  { key: "amavasya", en: "Amavasya reminders", od: "ଅମାବାସ୍ୟା ସ୍ମାରକ" },
  { key: "ekadashi", en: "Ekadashi reminders", od: "ଏକାଦଶୀ ସ୍ମାରକ" },
  { key: "fasting", en: "Fasting observances", od: "ବ୍ରତ ଓ ଉପବାସ" },
  { key: "countdowns", en: "Festival countdowns (3-day)", od: "ପର୍ବ ପୂର୍ବ ସୂଚନା (୩ ଦିନ)" },
  { key: "festival_greetings", en: "Festival-day greetings", od: "ପର୍ବ ଦିବସ ଶୁଭେଚ୍ଛା" },
  { key: "regional_events", en: "Regional temple events", od: "ଆଞ୍ଚଳିକ ମନ୍ଦିର ଉତ୍ସବ" },
  { key: "tomorrow_tithi", en: "Daily tomorrow's Tithi", od: "ଦୈନିକ ଆସନ୍ତାକାଲିର ତିଥି" },
];

export function NotificationDrawer({ open, onClose }: NotificationDrawerProps) {
  const { lang, t, pick } = useLanguage();
  const {
    prefs,
    togglePref,
    permission,
    requestAndSubscribe,
    reminders,
    loadingReminders,
    fetchPreviewReminders,
  } = useNotifications();

  useEffect(() => {
    if (open) {
      void fetchPreviewReminders();
    }
  }, [open, fetchPreviewReminders]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-charcoal/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={t.notifications.title}
    >
      <div className="w-full max-w-md h-full bg-ivory-card border-l border-ivory-border shadow-2xl flex flex-col">
        <div className="flex items-center justify-between border-b border-ivory-border px-5 py-4">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-forest" />
            <h2 className="text-lg font-semibold text-charcoal">{t.notifications.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="rounded-lg p-1.5 text-muted hover:bg-ivory-muted cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          <p className="text-xs text-muted leading-relaxed">{t.notifications.subtitle}</p>

          {/* Browser push permission status */}
          <div>
            {permission === "granted" ? (
              <div className="flex items-center gap-2 rounded-xl bg-forest-soft border border-forest/20 px-3.5 py-2.5 text-xs font-medium text-forest">
                <BellRing className="h-4 w-4 shrink-0" />
                <span>{t.notifications.permissionGranted}</span>
              </div>
            ) : permission === "denied" ? (
              <div className="flex items-center gap-2 rounded-xl bg-terracotta-soft border border-terracotta/20 px-3.5 py-2.5 text-xs font-medium text-terracotta">
                <BellOff className="h-4 w-4 shrink-0" />
                <span>{t.notifications.permissionDenied}</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => void requestAndSubscribe()}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-forest text-white py-2.5 px-4 text-sm font-medium hover:bg-forest-dark transition-colors cursor-pointer"
              >
                <BellRing className="h-4 w-4" />
                <span>{t.notifications.enableBrowserAlerts}</span>
              </button>
            )}
          </div>

          {/* 9 preference toggles */}
          <div className="space-y-2">
            {PREF_LABELS.map((item) => {
              const checked = prefs[item.key];
              return (
                <label
                  key={item.key}
                  className="flex items-center justify-between rounded-xl border border-ivory-border bg-ivory/60 px-3.5 py-2.5 cursor-pointer hover:bg-ivory-muted transition-colors"
                >
                  <span className="text-sm text-charcoal">
                    {lang === "od" ? item.od : item.en}
                  </span>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => togglePref(item.key)}
                    className="h-4 w-4 accent-forest cursor-pointer"
                  />
                </label>
              );
            })}
          </div>

          {/* Upcoming preview list */}
          <div className="space-y-3 pt-2 border-t border-ivory-border">
            <h3 className="text-sm font-semibold text-charcoal">
              {t.notifications.previewUpcoming}
            </h3>
            {loadingReminders ? (
              <p className="text-xs text-muted">{t.common.loading}</p>
            ) : reminders.length === 0 ? (
              <p className="text-xs text-muted">No reminders matching selected preferences in next 14 days.</p>
            ) : (
              <div className="space-y-2.5">
                {reminders.slice(0, 8).map((r) => (
                  <Link
                    key={`${r.event_key}-${r.target_date}`}
                    to={r.url}
                    onClick={onClose}
                    className="block rounded-xl border border-ivory-border bg-ivory p-3 hover:border-forest/40 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-bold text-forest">{pick(r.title)}</span>
                      <Badge variant="neutral">{r.scheduled_for_date}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted leading-relaxed">{pick(r.body)}</p>
                    {r.tithi_window && (
                      <div className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-terracotta">
                        <Clock className="h-3 w-3" />
                        <span>{pick(r.tithi_window.display)}</span>
                      </div>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

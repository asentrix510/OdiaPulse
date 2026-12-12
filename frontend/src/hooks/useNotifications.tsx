import { useCallback, useEffect, useState } from "react";
import { api } from "../services/api.ts";
import type { NotificationPreferences, ReminderPayload } from "../types/api.ts";
import { useLanguage } from "./useLanguage.tsx";
import { useLocality } from "./useLocality.tsx";

const PREFS_STORAGE_KEY = "odiapulse.notifications";

const DEFAULT_PREFS: NotificationPreferences = {
  tomorrow_festivals: true,
  tomorrow_tithi: false,
  purnima: true,
  amavasya: true,
  ekadashi: true,
  fasting: true,
  countdowns: true,
  festival_greetings: true,
  regional_events: true,
};

function readPrefs(): NotificationPreferences {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (raw) return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_PREFS;
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
}

export function useNotifications() {
  const { lang } = useLanguage();
  const { districtSlug } = useLocality();
  const [prefs, setPrefs] = useState<NotificationPreferences>(readPrefs);
  const [permission, setPermission] = useState<NotificationPermission>(() =>
    typeof Notification !== "undefined" ? Notification.permission : "default"
  );
  const [reminders, setReminders] = useState<ReminderPayload[]>([]);
  const [loadingReminders, setLoadingReminders] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage write errors
    }
  }, [prefs]);

  const togglePref = useCallback((key: keyof NotificationPreferences) => {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const fetchPreviewReminders = useCallback(async () => {
    setLoadingReminders(true);
    try {
      const res = await api.getUpcomingReminders({ ...prefs, days: 14 });
      setReminders(res.reminders);
    } catch {
      setReminders([]);
    } finally {
      setLoadingReminders(false);
    }
  }, [prefs]);

  const requestAndSubscribe = useCallback(async () => {
    if (typeof Notification === "undefined") return;
    const result = await Notification.requestPermission();
    setPermission(result);
    if (result !== "granted") return;

    try {
      if ("serviceWorker" in navigator) {
        const reg = await navigator.serviceWorker.register("/sw.js");
        const vapid = await api.getVapidPublicKey().catch(() => ({ configured: false, public_key: null }));
        if (vapid.configured && vapid.public_key && reg.pushManager) {
          const existing = await reg.pushManager.getSubscription();
          const sub =
            existing ??
            (await reg.pushManager.subscribe({
              userVisibleOnly: true,
              applicationServerKey: urlBase64ToUint8Array(vapid.public_key) as BufferSource,
            }));
          const json = sub.toJSON();
          if (json.endpoint && json.keys?.p256dh && json.keys?.auth) {
            await api.subscribePush({
              endpoint: json.endpoint,
              keys: { p256dh: json.keys.p256dh, auth: json.keys.auth },
              district_slug: districtSlug,
              language: lang,
              preferences: prefs,
            });
          }
        }
      }
    } catch {
      // Local notifications remain usable even if server VAPID is not configured
    }
  }, [districtSlug, lang, prefs]);

  return {
    prefs,
    togglePref,
    permission,
    requestAndSubscribe,
    reminders,
    loadingReminders,
    fetchPreviewReminders,
  };
}

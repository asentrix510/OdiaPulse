import {
  Cloud,
  CloudFog,
  CloudMoon,
  CloudRain,
  CloudSun,
  Moon,
  Sun,
  type LucideIcon,
} from "lucide-react";

export interface WeatherVisual {
  image: string;
  alt: string;
  Icon: LucideIcon;
  iconClass: string;
  isNight: boolean;
}

function parseHHMMToMinutes(value?: string | null): number | null {
  if (!value) return null;
  const match = /^(\d{1,2}):(\d{2})/.exec(value.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;
  return hours * 60 + minutes;
}

export function getCurrentISTMinutes(now: Date = new Date()): number {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(now);
    const h = Number(parts.find((p) => p.type === "hour")?.value ?? NaN);
    const m = Number(parts.find((p) => p.type === "minute")?.value ?? NaN);
    if (!Number.isNaN(h) && !Number.isNaN(m)) {
      return (h % 24) * 60 + m;
    }
  } catch {
    // Fallback to UTC+5:30 offset if Intl timezone is unavailable
  }
  const ist = new Date(now.getTime() + 330 * 60 * 1000);
  return ist.getUTCHours() * 60 + ist.getUTCMinutes();
}

export function isNightInOdisha(options?: {
  sunrise?: string | null;
  sunset?: string | null;
  now?: Date;
}): boolean {
  const nowMinutes = getCurrentISTMinutes(options?.now);
  const sunriseMinutes = parseHHMMToMinutes(options?.sunrise) ?? 6 * 60;
  const sunsetMinutes = parseHHMMToMinutes(options?.sunset) ?? 18 * 60;
  return nowMinutes < sunriseMinutes || nowMinutes >= sunsetMinutes;
}

export function getWeatherVisual(
  conditionEn: string,
  rainProbability: number,
  options?: {
    sunrise?: string | null;
    sunset?: string | null;
    isNight?: boolean;
    now?: Date;
  }
): WeatherVisual {
  const cond = conditionEn.toLowerCase();
  const night =
    options?.isNight ??
    isNightInOdisha({
      sunrise: options?.sunrise,
      sunset: options?.sunset,
      now: options?.now,
    });

  if (/rain|drizzle|thunder|storm|shower/.test(cond) || rainProbability >= 55) {
    return {
      image: "/images/weather/rainy.jpg",
      alt: night
        ? "Night monsoon showers over coastal Odisha"
        : "Monsoon rain over coastal Odisha",
      Icon: CloudRain,
      iconClass: night ? "text-sky-300" : "text-sky-600 dark:text-sky-400",
      isNight: night,
    };
  }

  if (/fog|mist|haze|smoke/.test(cond)) {
    return {
      image: "/images/weather/misty.jpg",
      alt: night
        ? "Evening mist over Mahanadi river valley"
        : "Morning mist over Mahanadi river valley",
      Icon: CloudFog,
      iconClass: night ? "text-slate-300" : "text-slate-500 dark:text-slate-300",
      isNight: night,
    };
  }

  if (/partly/.test(cond)) {
    return {
      image: "/images/weather/cloudy.jpg",
      alt: night
        ? "Partly cloudy night sky over coastal Odisha"
        : "Partly cloudy skies over coastal Odisha",
      Icon: night ? CloudMoon : CloudSun,
      iconClass: night ? "text-amber-200" : "text-saffron",
      isNight: night,
    };
  }

  if (/cloud|overcast/.test(cond)) {
    return {
      image: "/images/weather/cloudy.jpg",
      alt: night
        ? "Overcast night clouds above coastal Odisha"
        : "Cloudy skies over coastal Odisha",
      Icon: night ? CloudMoon : Cloud,
      iconClass: night ? "text-slate-200" : "text-sky-600 dark:text-sky-300",
      isNight: night,
    };
  }

  if (night) {
    return {
      image: "/images/briefing/chilika-boat.jpg",
      alt: "Calm twilight waters of Chilika Lake at night",
      Icon: Moon,
      iconClass: "text-amber-300",
      isNight: true,
    };
  }

  return {
    image: "/images/weather/sunny.jpg",
    alt: "Clear golden sunlight over Odisha coastline",
    Icon: Sun,
    iconClass: "text-saffron",
    isNight: false,
  };
}

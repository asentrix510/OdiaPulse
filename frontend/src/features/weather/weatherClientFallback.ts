import type {
  AirQualityInfo,
  BilingualText,
  DailyForecastItem,
  District,
  HourlyForecastItem,
  WeatherAlert,
  WeatherResponse,
} from "../../types/api.ts";

const WMO_MAP: Record<number, BilingualText> = {
  0: { en: "Clear sky", od: "ନିର୍ମଳ ଆକାଶ" },
  1: { en: "Mainly clear", od: "ପ୍ରାୟତଃ ନିର୍ମଳ" },
  2: { en: "Partly cloudy", od: "ଆଂଶିକ ମେଘୁଆ" },
  3: { en: "Overcast", od: "ମେଘାଚ୍ଛନ୍ନ" },
  45: { en: "Foggy", od: "କୁହୁଡ଼ିଆ" },
  48: { en: "Dense fog", od: "ଘନ କୁହୁଡ଼ି" },
  51: { en: "Light drizzle", od: "ଝିପିଝିପି ବର୍ଷା" },
  53: { en: "Moderate drizzle", od: "ମଧ୍ୟମ ଝିପିଝିପି ବର୍ଷା" },
  55: { en: "Dense drizzle", od: "ଘନ ଝିପିଝିପି ବର୍ଷା" },
  61: { en: "Light rain", od: "ହାଲୁକା ବର୍ଷା" },
  63: { en: "Moderate rain", od: "ମଧ୍ୟମ ବର୍ଷା" },
  65: { en: "Heavy rain", od: "ପ୍ରବଳ ବର୍ଷା" },
  80: { en: "Light rain showers", od: "ହାଲୁକା ବର୍ଷା ଝଡ଼ି" },
  81: { en: "Moderate showers", od: "ମଧ୍ୟମ ବର୍ଷା ଝଡ଼ି" },
  82: { en: "Violent rain showers", od: "ପ୍ରବଳ ବର୍ଷା ଝଡ଼ି" },
  95: { en: "Thunderstorm", od: "ବଜ୍ରପାତ ସହ ବର୍ଷା" },
  96: { en: "Thunderstorm with hail", od: "କୁଆପଥର ଓ ବଜ୍ରପାତ" },
  99: { en: "Severe thunderstorm", od: "ଭୀଷଣ କାଳବୈଶାଖୀ / ବଜ୍ରପାତ" },
};

function wmoText(code: number): BilingualText {
  return WMO_MAP[code] ?? { en: "Partly cloudy", od: "ଆଂଶିକ ମେଘୁଆ" };
}

function aqiCategory(aqi: number | null): BilingualText {
  if (aqi === null) return { en: "Unavailable", od: "ଉପଲବ୍ଧ ନାହିଁ" };
  if (aqi <= 50) return { en: "Good", od: "ଉତ୍ତମ" };
  if (aqi <= 100) return { en: "Moderate", od: "ମଧ୍ୟମ" };
  if (aqi <= 150) return { en: "Sensitive Groups", od: "ସମ୍ବେଦନଶୀଳ" };
  if (aqi <= 200) return { en: "Unhealthy", od: "ଅସ୍ୱାସ୍ଥ୍ୟକର" };
  return { en: "Very Unhealthy", od: "ଅତ୍ୟନ୍ତ ଅସ୍ୱାସ୍ଥ୍ୟକର" };
}

function deriveAlerts(tempMax: number, rainMm: number, windMax: number, code: number): WeatherAlert[] {
  const alerts: WeatherAlert[] = [];
  if (tempMax >= 44) {
    alerts.push({
      alert_type: "heatwave",
      severity: "warning",
      title: { en: "Severe Heatwave Alert", od: "ତୀବ୍ର ଗ୍ରୀଷ୍ମ ପ୍ରବାହ ସତର୍କତା" },
      description: {
        en: `Peak temperature near ${tempMax.toFixed(1)}°C. Avoid midday sun and stay hydrated.`,
        od: `ତାପମାତ୍ରା ${tempMax.toFixed(1)}°C ପାଖାପାଖି ରହିବ। ଖରାବେଳେ ବାହାରକୁ ଯିବାରୁ ବିରତ ରୁହନ୍ତୁ।`,
      },
    });
  } else if (tempMax >= 40) {
    alerts.push({
      alert_type: "heatwave",
      severity: "watch",
      title: { en: "Heatwave Advisory", od: "ଗ୍ରୀଷ୍ମ ପ୍ରବାହ ସୂଚନା" },
      description: {
        en: `High daytime temperature around ${tempMax.toFixed(1)}°C expected.`,
        od: `ଦିନର ସର୍ବୋଚ୍ଚ ତାପମାତ୍ରା ପ୍ରାୟ ${tempMax.toFixed(1)}°C ରହିବା ସମ୍ଭାବନା ଅଛି।`,
      },
    });
  }
  if (windMax >= 60) {
    alerts.push({
      alert_type: "cyclone_wind",
      severity: "warning",
      title: { en: "High Wind / Cyclonic Gust Alert", od: "ପ୍ରବଳ ପବନ / ବାତ୍ୟା ସତର୍କତା" },
      description: {
        en: `Strong winds up to ${Math.round(windMax)} km/h forecast. Secure loose outdoor items.`,
        od: `ଘଣ୍ଟାପ୍ରତି ${Math.round(windMax)} କିମି ବେଗରେ ପବନ ବହିବା ସମ୍ଭାବନା। ସୁରକ୍ଷିତ ସ୍ଥାନରେ ରୁହନ୍ତୁ।`,
      },
    });
  }
  if (rainMm >= 65 || code === 65 || code === 82) {
    alerts.push({
      alert_type: "heavy_rainfall",
      severity: "warning",
      title: { en: "Heavy Rainfall Alert", od: "ପ୍ରବଳ ବର୍ଷା ସତର୍କତା" },
      description: {
        en: "Heavy rainfall expected in the locality. Watch for waterlogging.",
        od: "ଅଞ୍ଚଳରେ ପ୍ରବଳ ବର୍ଷା ସମ୍ଭାବନା ରହିଛି। ସତର୍କ ରୁହନ୍ତୁ।",
      },
    });
  } else if (code === 95 || code === 96 || code === 99) {
    alerts.push({
      alert_type: "thunderstorm",
      severity: "watch",
      title: { en: "Thunderstorm / Kalabaisakhi Watch", od: "ବଜ୍ରପାତ ଓ କାଳବୈଶାଖୀ ସତର୍କତା" },
      description: {
        en: "Thunderstorm activity possible today. Stay indoors during lightning.",
        od: "ଆଜି ବଜ୍ରପାତ ସହ ବର୍ଷା ସମ୍ଭାବନା। ବିଜୁଳି ସମୟରେ ଘର ଭିତରେ ରୁହନ୍ତୁ।",
      },
    });
  }
  return alerts;
}

/**
 * Fetch live weather + AQI straight from Open-Meteo in the browser (CORS: *)
 * when Render's shared cloud IP hits Open-Meteo's rate limit (`error: true` / fallback).
 */
export async function fetchDirectOpenMeteoWeather(
  district: District,
  existingSunrise?: string | null,
  existingSunset?: string | null
): Promise<WeatherResponse | null> {
  const fcUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${district.lat}&longitude=${district.lon}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m` +
    `&hourly=temperature_2m,precipitation_probability,weather_code` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max` +
    `&timezone=Asia%2FKolkata&forecast_days=7`;
  const aqUrl =
    `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${district.lat}&longitude=${district.lon}` +
    `&current=us_aqi,pm10,pm2_5&timezone=Asia%2FKolkata`;

  try {
    const [fcRes, aqRes] = await Promise.all([
      fetch(fcUrl),
      fetch(aqUrl).catch(() => null),
    ]);
    if (!fcRes.ok) return null;
    const fc = (await fcRes.json()) as {
      error?: boolean;
      current?: Record<string, number>;
      hourly?: {
        time?: string[];
        temperature_2m?: number[];
        precipitation_probability?: number[];
        weather_code?: number[];
      };
      daily?: {
        time?: string[];
        weather_code?: number[];
        temperature_2m_max?: number[];
        temperature_2m_min?: number[];
        precipitation_sum?: number[];
        precipitation_probability_max?: number[];
        wind_speed_10m_max?: number[];
      };
    };
    if (!fc || fc.error || !fc.current) return null;

    let air_quality: AirQualityInfo | null = null;
    if (aqRes?.ok) {
      const aq = (await aqRes.json()) as {
        error?: boolean;
        current?: { us_aqi?: number; pm10?: number; pm2_5?: number };
      };
      if (aq && !aq.error && aq.current) {
        const usAqi = typeof aq.current.us_aqi === "number" ? Math.round(aq.current.us_aqi) : null;
        air_quality = {
          us_aqi: usAqi,
          pm2_5: aq.current.pm2_5 ?? null,
          pm10: aq.current.pm10 ?? null,
          category: aqiCategory(usAqi),
        };
      }
    }

    const hTimes = fc.hourly?.time ?? [];
    const hTemps = fc.hourly?.temperature_2m ?? [];
    const hProbs = fc.hourly?.precipitation_probability ?? [];
    const hCodes = fc.hourly?.weather_code ?? [];

    const nowIstPrefix = new Intl.DateTimeFormat("sv-SE", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
    })
      .format(new Date())
      .replace(" ", "T");

    let startIdx = hTimes.findIndex((t) => t.startsWith(nowIstPrefix));
    if (startIdx < 0) startIdx = 0;

    const hourly: HourlyForecastItem[] = [];
    for (let i = startIdx; i < Math.min(startIdx + 24, hTimes.length); i++) {
      const code = Number(hCodes[i] ?? 1);
      hourly.push({
        time: hTimes[i],
        temperature_c: Number(hTemps[i] ?? 0),
        rain_probability: Number(hProbs[i] ?? 0),
        weather_code: code,
        condition: wmoText(code),
      });
    }

    const dDates = fc.daily?.time ?? [];
    const daily: DailyForecastItem[] = dDates.map((date, i) => {
      const code = Number(fc.daily?.weather_code?.[i] ?? 1);
      return {
        date,
        temp_max_c: Number(fc.daily?.temperature_2m_max?.[i] ?? 0),
        temp_min_c: Number(fc.daily?.temperature_2m_min?.[i] ?? 0),
        rain_probability: Number(fc.daily?.precipitation_probability_max?.[i] ?? 0),
        precipitation_mm: Number(fc.daily?.precipitation_sum?.[i] ?? 0),
        wind_speed_max_kmh: Number(fc.daily?.wind_speed_10m_max?.[i] ?? 0),
        weather_code: code,
        condition: wmoText(code),
      };
    });

    const curCode = Number(fc.current.weather_code ?? 1);
    const curRainProb = hourly[0]?.rain_probability ?? daily[0]?.rain_probability ?? 0;
    const todayMax = daily[0]?.temp_max_c ?? Number(fc.current.temperature_2m ?? 27);
    const todayRain = daily[0]?.precipitation_mm ?? 0;
    const maxWind = Math.max(
      Number(fc.current.wind_speed_10m ?? 0),
      ...daily.slice(0, 2).map((d) => d.wind_speed_max_kmh)
    );

    return {
      district_slug: district.slug,
      district_name: district.name,
      updated_at: new Date().toISOString(),
      source: "open-meteo",
      is_fallback: false,
      current: {
        temperature_c: Number(fc.current.temperature_2m ?? 27),
        feels_like_c: Number(fc.current.apparent_temperature ?? fc.current.temperature_2m ?? 27),
        humidity_percent: Math.round(Number(fc.current.relative_humidity_2m ?? 60)),
        wind_speed_kmh: Number(fc.current.wind_speed_10m ?? 10),
        rain_probability: curRainProb,
        weather_code: curCode,
        condition: wmoText(curCode),
        sunrise: existingSunrise ?? null,
        sunset: existingSunset ?? null,
      },
      air_quality,
      alerts: deriveAlerts(todayMax, todayRain, maxWind, curCode),
      hourly,
      daily,
    };
  } catch {
    return null;
  }
}

export interface BilingualText {
  en: string;
  od: string;
}

export interface District {
  slug: string;
  name: BilingualText;
  headquarters: BilingualText;
  region: string;
  lat: number;
  lon: number;
  aliases: string[];
}

export interface DistrictListResponse {
  total: number;
  districts: District[];
}

export interface LocationResolveResponse {
  district: District;
  distance_km: number | null;
  resolved_place: string | null;
  in_odisha: boolean;
  source: string;
}

export interface TithiWindow {
  tithi: BilingualText;
  start_ist_iso: string;
  end_ist_iso: string;
  display: BilingualText;
}

export interface TransitionItem {
  name: BilingualText;
  index: number;
  start_ist: string;
  end_ist: string;
}

export interface FestivalSummaryRef {
  slug: string;
  name: BilingualText;
  category: string;
  is_major: boolean;
  is_government_holiday: boolean;
  tithi_window?: TithiWindow | null;
}

export interface DailyPanjikaResponse {
  gregorian_date: string;
  district_slug: string;
  district_name: BilingualText;
  weekday: BilingualText;
  odia_date: {
    solar_month: BilingualText;
    solar_day: number;
    solar_day_od: string;
    lunar_month: BilingualText;
    display_en: string;
    display_od: string;
  };
  odia_sal: number;
  odia_sal_od: string;
  shaka_year: number;
  paksha: BilingualText;
  tithi: BilingualText;
  tithi_index: number;
  tithi_start_ist: string;
  tithi_end_ist: string;
  tithi_window?: TithiWindow | null;
  tithi_transitions: TransitionItem[];
  nakshatra: BilingualText;
  nakshatra_end_ist: string;
  nakshatra_transitions: TransitionItem[];
  yoga: BilingualText;
  yoga_end_ist: string;
  karana: BilingualText;
  solar_rashi: BilingualText;
  moon_rashi: BilingualText;
  sunrise_ist: string;
  sunset_ist: string;
  moonrise_ist: string | null;
  moonset_ist: string | null;
  is_sankranti: boolean;
  sankranti_name?: BilingualText | null;
  is_adhika_masa: boolean;
  significance: BilingualText;
  tradition: string;
  festivals: FestivalSummaryRef[];
  lunar_observances: FestivalSummaryRef[];
}

export interface MonthDaySummary {
  gregorian_date: string;
  day: number;
  weekday_index: number;
  odia_solar_month: BilingualText;
  odia_solar_day: number;
  odia_solar_day_od: string;
  odia_lunar_month: BilingualText;
  paksha_key: string;
  tithi: BilingualText;
  tithi_index: number;
  is_purnima: boolean;
  is_amavasya: boolean;
  is_ekadashi: boolean;
  is_sankranti: boolean;
  festivals: FestivalSummaryRef[];
  lunar_observances: FestivalSummaryRef[];
}

export interface MonthlyCalendarResponse {
  year: number;
  month: number;
  district_slug: string;
  district_name: BilingualText;
  odia_months_spanned: BilingualText[];
  odia_sal: number;
  days: MonthDaySummary[];
}

export interface AnnualMonthSummary {
  month: number;
  month_name_en: string;
  odia_months_spanned: BilingualText[];
  major_festivals: Array<{
    date: string;
    slug: string;
    name: BilingualText;
    is_major: boolean;
  }>;
  purnima_dates: string[];
  amavasya_dates: string[];
}

export interface AnnualCalendarResponse {
  year: number;
  district_slug: string;
  odia_sal_range: string;
  months: AnnualMonthSummary[];
}

export interface FestivalUpcomingDateItem {
  event_date: string;
  end_date: string | null;
  odia_month: string;
  tithi: string;
  days_remaining: number;
  tithi_window?: TithiWindow | null;
}

export interface FestivalListItem {
  slug: string;
  name: BilingualText;
  category: string;
  duration_days: number;
  is_major: boolean;
  is_government_holiday: boolean;
  short_summary: BilingualText;
  next_date: string | null;
  days_remaining: number | null;
  next_tithi_window?: TithiWindow | null;
}

export interface FestivalListResponse {
  total: number;
  items: FestivalListItem[];
}

export interface FestivalDetailResponse {
  slug: string;
  name: BilingualText;
  category: string;
  duration_days: number;
  is_major: boolean;
  is_government_holiday: boolean;
  short_summary: BilingualText;
  significance: BilingualText;
  history: BilingualText;
  customs: { en: string[]; od: string[] };
  rituals: { en: string[]; od: string[] };
  traditional_food: { en: string[]; od: string[] };
  regional_variations: BilingualText;
  related_festivals: FestivalListItem[];
  upcoming_dates: FestivalUpcomingDateItem[];
}

export interface UpcomingObservanceItem {
  slug: string;
  name: BilingualText;
  category: string;
  event_date: string;
  end_date: string | null;
  days_remaining: number;
  is_major: boolean;
  short_summary: BilingualText;
  odia_month: string | null;
  tithi: string | null;
  tithi_window?: TithiWindow | null;
}

export interface UpcomingObservancesResponse {
  from_date: string;
  days_ahead: number;
  items: UpcomingObservanceItem[];
}

export interface WeatherAlert {
  alert_type: string;
  severity: string;
  title: BilingualText;
  description: BilingualText;
}

export interface CurrentWeather {
  temperature_c: number;
  feels_like_c: number;
  humidity_percent: number;
  wind_speed_kmh: number;
  rain_probability: number;
  weather_code: number;
  condition: BilingualText;
  sunrise?: string | null;
  sunset?: string | null;
}

export interface HourlyForecastItem {
  time: string;
  temperature_c: number;
  rain_probability: number;
  weather_code: number;
  condition: BilingualText;
}

export interface DailyForecastItem {
  date: string;
  temp_max_c: number;
  temp_min_c: number;
  rain_probability: number;
  precipitation_mm: number;
  wind_speed_max_kmh: number;
  weather_code: number;
  condition: BilingualText;
}

export interface AirQualityInfo {
  us_aqi: number | null;
  pm2_5: number | null;
  pm10: number | null;
  category: BilingualText;
}

export interface WeatherResponse {
  district_slug: string;
  district_name: BilingualText;
  updated_at: string;
  source: string;
  is_fallback: boolean;
  current: CurrentWeather;
  air_quality: AirQualityInfo | null;
  alerts: WeatherAlert[];
  hourly: HourlyForecastItem[];
  daily: DailyForecastItem[];
}

export interface NewsCategoryItem {
  key: string;
  label: BilingualText;
}

export interface NewsArticle {
  id: number;
  title: string;
  summary: string;
  url: string;
  source_name: string;
  category: string;
  category_label: BilingualText;
  district_slug: string | null;
  language: string;
  image_url: string | null;
  published_at: string;
  is_fallback: boolean;
}

export interface NewsListResponse {
  total: number;
  page: number;
  page_size: number;
  categories: NewsCategoryItem[];
  articles: NewsArticle[];
}

export interface NotificationPreferences {
  tomorrow_festivals: boolean;
  tomorrow_tithi: boolean;
  purnima: boolean;
  amavasya: boolean;
  ekadashi: boolean;
  fasting: boolean;
  countdowns: boolean;
  festival_greetings: boolean;
  regional_events: boolean;
}

export interface ReminderPayload {
  event_key: string;
  category: string;
  target_date: string;
  scheduled_for_date: string;
  title: BilingualText;
  body: BilingualText;
  url: string;
  tithi_window?: TithiWindow | null;
}

export interface UpcomingRemindersResponse {
  from_date: string;
  days: number;
  reminders: ReminderPayload[];
}

export interface CurrencyRateItem {
  code: string;
  name: BilingualText;
  inr_per_unit: number;
}

export interface CurrencyRatesResponse {
  base: string;
  as_of_date: string;
  source: string;
  is_fallback: boolean;
  rates: CurrencyRateItem[];
}

export interface GovernmentSchemeItem {
  slug: string;
  name: BilingualText;
  department: BilingualText;
  summary: BilingualText;
  eligibility: BilingualText;
  benefit: BilingualText;
  official_url: string;
  category: string;
}

export interface HelplineItem {
  number: string;
  name: BilingualText;
  description: BilingualText;
}

export interface UtilityHubOverviewResponse {
  updated_at: string;
  district_slug: string;
  currency: CurrencyRatesResponse;
  schemes: GovernmentSchemeItem[];
  helplines: HelplineItem[];
  agri_mandi_note: BilingualText;
  reference_notes: Record<string, string>;
  disclaimer?: BilingualText | null;
}

export interface DailyBriefingResponse {
  generated_at: string;
  target_date: string;
  district_slug: string;
  district_name: BilingualText;
  greeting: BilingualText;
  panjika: DailyPanjikaResponse;
  next_observance: UpcomingObservanceItem | null;
  upcoming_events: UpcomingObservanceItem[];
  weather: {
    temperature_c: number;
    feels_like_c: number;
    condition: BilingualText;
    rain_probability: number;
    humidity_percent: number;
    is_fallback: boolean;
    alerts: WeatherAlert[];
  };
  headlines: NewsArticle[];
  cultural_highlight: {
    topic: string;
    title: BilingualText;
    body: BilingualText;
    image_url?: string | null;
    source_url?: string | null;
    attribution?: string | null;
  };
}

export interface DistrictPlaceItem {
  name: BilingualText;
  wiki_title: string;
  image_url: string | null;
  source_url: string;
  attribution: string;
}

export interface DistrictPlacesResponse {
  district_slug: string;
  district_name: BilingualText;
  total: number;
  places: DistrictPlaceItem[];
}

export interface MediaAssetResponse {
  title: string;
  image_url: string | null;
  source_url: string;
  attribution: string;
}

export interface FestivalMediaResponse {
  items: MediaAssetResponse[];
}

export interface JobPortalLink {
  key: string;
  name: BilingualText;
  url: string;
  scope: string;
  sector: string;
}

export interface JobListingItem {
  id: number;
  title: string;
  organization: string;
  summary: string;
  url: string;
  source_name: string;
  official_url: string | null;
  advt_no: string | null;
  scope: "odisha" | "all_india" | string;
  employment_type?: "govt" | "private" | string;
  sector: string;
  sector_label: BilingualText;
  role_category: string;
  role_label: BilingualText;
  qualification: string;
  qualification_label: BilingualText;
  district_slug: string | null;
  vacancies: number | null;
  age_min: number | null;
  age_max: number | null;
  salary_info: string | null;
  apply_mode: "online" | "offline" | "walk_in" | string;
  status: "open" | "upcoming" | "exam_scheduled" | string;
  start_date: string | null;
  last_date: string | null;
  exam_date: string | null;
  is_verified: boolean;
  is_featured: boolean;
  published_at: string;
}

export interface JobStatsResponse {
  total_active: number;
  odisha_count: number;
  govt_count?: number;
  private_count?: number;
  verified_count: number;
  total_vacancies: number;
  closing_soon_count: number;
}

export interface JobListResponse {
  total: number;
  page: number;
  page_size: number;
  stats: JobStatsResponse;
  sector_counts: Record<string, number>;
  role_counts: Record<string, number>;
  qualification_counts: Record<string, number>;
  jobs: JobListingItem[];
  portals: JobPortalLink[];
}

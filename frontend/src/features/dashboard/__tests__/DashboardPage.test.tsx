import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LanguageProvider } from "../../../hooks/useLanguage.tsx";
import { LocalityProvider } from "../../../hooks/useLocality.tsx";
import { ThemeProvider } from "../../../hooks/useTheme.tsx";
import { api } from "../../../services/api.ts";
import type { DailyBriefingResponse } from "../../../types/api.ts";
import { DashboardPage } from "../DashboardPage.tsx";

const MOCK_BRIEFING: DailyBriefingResponse = {
  generated_at: "2026-12-14T07:00:00+05:30",
  target_date: "2026-12-14",
  district_slug: "khordha",
  district_name: { en: "Khordha", od: "ଖୋର୍ଦ୍ଧା" },
  greeting: { en: "Good Morning", od: "ସୁପ୍ରଭାତ" },
  panjika: {
    gregorian_date: "2026-12-14",
    district_slug: "khordha",
    district_name: { en: "Khordha", od: "ଖୋର୍ଦ୍ଧା" },
    weekday: { en: "Monday", od: "ସୋମବାର" },
    odia_date: {
      solar_month: { en: "Margasira", od: "ମାର୍ଗଶିର" },
      solar_day: 29,
      solar_day_od: "୨୯",
      lunar_month: { en: "Margasira", od: "ମାର୍ଗଶିର" },
      display_en: "29 Margasira",
      display_od: "୨୯ ମାର୍ଗଶିର",
    },
    odia_sal: 1434,
    odia_sal_od: "୧୪୩୪",
    shaka_year: 1948,
    paksha: { en: "Shukla Paksha", od: "ଶୁକ୍ଳ ପକ୍ଷ" },
    tithi: { en: "Shukla Panchami", od: "ଶୁକ୍ଳ ପଞ୍ଚମୀ" },
    tithi_index: 5,
    tithi_start_ist: "06:10 AM",
    tithi_end_ist: "04:18 PM",
    tithi_window: {
      tithi: { en: "Shukla Panchami", od: "ଶୁକ୍ଳ ପଞ୍ଚମୀ" },
      start_ist_iso: "2026-12-14T06:10:00+05:30",
      end_ist_iso: "2026-12-15T16:18:00+05:30",
      display: {
        en: "Tithi Window: Until 04:18 PM (15 Dec)",
        od: "ତିଥି ସମୟ: ୧୫ ଡିସେମ୍ବର ଅପରାହ୍ଣ ୪:୧୮ ପର୍ଯ୍ୟନ୍ତ",
      },
    },
    tithi_transitions: [],
    nakshatra: { en: "Dhanistha", od: "ଧନିଷ୍ଠା" },
    nakshatra_end_ist: "08:30 PM",
    nakshatra_transitions: [],
    yoga: { en: "Harshana", od: "ହର୍ଷଣ" },
    yoga_end_ist: "09:15 PM",
    karana: { en: "Bava", od: "ବବ" },
    solar_rashi: { en: "Vrishchika", od: "ବୃଶ୍ଚିକ" },
    moon_rashi: { en: "Makara", od: "ମକର" },
    sunrise_ist: "06:14 AM",
    sunset_ist: "05:11 PM",
    moonrise_ist: "10:15 AM",
    moonset_ist: "09:42 PM",
    is_sankranti: false,
    sankranti_name: null,
    is_adhika_masa: false,
    significance: { en: "Auspicious day", od: "ଶୁଭ ଦିବସ" },
    tradition: "Odia Kohinoor Panjika",
    festivals: [],
    lunar_observances: [],
  },
  next_observance: {
    slug: "mokshada-ekadashi",
    name: { en: "Mokshada Ekadashi", od: "ମୋକ୍ଷଦା ଏକାଦଶୀ" },
    category: "lunar_observance",
    is_major: true,
    event_date: "2026-12-20",
    end_date: null,
    days_remaining: 6,
    odia_month: "Margasira",
    tithi: "Shukla Ekadashi",
    short_summary: { en: "Sacred Ekadashi observance", od: "ପବିତ୍ର ଏକାଦଶୀ" },
    tithi_window: {
      tithi: { en: "Shukla Ekadashi", od: "ଶୁକ୍ଳ ଏକାଦଶୀ" },
      start_ist_iso: "2026-12-19T19:42:00+05:30",
      end_ist_iso: "2026-12-20T18:15:00+05:30",
      display: {
        en: "Ekadashi: Dec 19, 07:42 PM – Dec 20, 06:15 PM",
        od: "ଏକାଦଶୀ: ୧୯ ଡିସେମ୍ବର ସନ୍ଧ୍ୟା ୭:୪୨ – ୨୦ ଡିସେମ୍ବର ସନ୍ଧ୍ୟା ୬:୧୫",
      },
    },
  },
  upcoming_events: [
    {
      slug: "dhanu-yatra",
      name: { en: "Dhanu Yatra, Bargarh", od: "ଧନୁ ଯାତ୍ରା" },
      category: "regional_temple",
      is_major: true,
      event_date: "2026-12-27",
      end_date: "2027-01-06",
      days_remaining: 13,
      odia_month: "Pausa",
      tithi: "Shukla Tritiya",
      short_summary: { en: "Open-air theatre in Bargarh", od: "ବରଗଡ଼ ଧନୁ ଯାତ୍ରା" },
      tithi_window: null,
    },
  ],
  weather: {
    temperature_c: 26,
    feels_like_c: 27,
    condition: { en: "Clear & Mild", od: "ସଫା ପାଗ" },
    rain_probability: 10,
    humidity_percent: 58,
    is_fallback: false,
    alerts: [
      {
        alert_type: "wind",
        severity: "warning",
        title: { en: "Yellow Wind Advisory, Puri Coast", od: "ବାୟୁ ସତର୍କତା" },
        description: { en: "Gusty coastal winds 40-50 km/h.", od: "୪୦-୫୦ କିମି ବେଗରେ ପବନ" },
      },
    ],
  },
  headlines: [
    {
      id: 1,
      title: "Bhubaneswar Metro Phase-1 corridor reaches Trisulia milestone",
      summary: "Viaduct girders placed ahead of schedule.",
      url: "https://example.com/1",
      source_name: "Sambad English",
      category: "local",
      category_label: { en: "Infrastructure", od: "ଭିତ୍ତିଭୂମି" },
      district_slug: "khordha",
      language: "en",
      image_url: null,
      published_at: "2026-12-14T06:00:00Z",
      is_fallback: false,
    },
  ],
  cultural_highlight: {
    topic: "HANDLOOM",
    title: { en: "Sambalpuri Bandha (Ikat)", od: "ସମ୍ବଲପୁରୀ ବାନ୍ଧ" },
    body: {
      en: "Master weavers tie-dye warp and weft into temple geometry.",
      od: "ସମ୍ବଲପୁରୀ ବାନ୍ଧ କଳା",
    },
  },
};

beforeEach(() => {
  vi.spyOn(api, "getDistricts").mockResolvedValue({ total: 0, districts: [] });
  vi.spyOn(api, "getDailyBriefing").mockResolvedValue(MOCK_BRIEFING);
  vi.spyOn(api, "getDistrictPlaces").mockResolvedValue({
    district_slug: "khordha",
    district_name: { en: "Khordha", od: "ଖୋର୍ଦ୍ଧା" },
    total: 0,
    places: [],
  });
  vi.spyOn(api, "getFestivalMedia").mockResolvedValue({ items: [] });
});

afterEach(() => {
  vi.restoreAllMocks();
  cleanup();
});

function renderDashboard(theme: "light" | "dark") {
  localStorage.setItem("odiapulse.theme", theme);
  return render(
    <ThemeProvider key={theme}>
      <LanguageProvider>
        <LocalityProvider>
          <MemoryRouter initialEntries={["/"]}>
            <DashboardPage />
          </MemoryRouter>
        </LocalityProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

describe("DashboardPage Stitch Desktop Format", () => {
  it("renders editorial hero, Konark Panjika card, weather alert, Almanac grid, headlines, and observance card in Dark Mode", async () => {
    renderDashboard("dark");

    await waitFor(() => {
      expect(screen.getByText(/Good Morning/i)).toBeTruthy();
    });

    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(screen.getByText("1948 Saka • 1434 Sal")).toBeTruthy();
    expect(screen.getByText("29 Margasira")).toBeTruthy();
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(screen.getByText("Sacred Almanac & Solar Timings")).toBeTruthy();
    expect(screen.getByText("Shukla Panchami")).toBeTruthy();
    expect(screen.getByText("Dhanistha")).toBeTruthy();
    expect(screen.getByText("26°C")).toBeTruthy();
    expect(screen.getByText("Morning Dispatches")).toBeTruthy();
    expect(screen.getByText("Sambad English")).toBeTruthy();
    expect(screen.queryByText(/Infrastructure/i)).toBeNull();
    expect(
      screen.getByText("Bhubaneswar Metro Phase-1 elevated corridor reaches Trisulia milestone".replace("elevated ", ""))
    ).toBeTruthy();
    expect(screen.getByText("Sambalpuri Bandha (Ikat)")).toBeTruthy();
    expect(screen.getByText("Mokshada Ekadashi")).toBeTruthy();
  });

  it("renders identical hierarchy in Light Mode", async () => {
    renderDashboard("light");

    await waitFor(() => {
      expect(screen.getByText("Sacred Almanac & Solar Timings")).toBeTruthy();
    });

    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(screen.getByRole("link", { name: /Open Odia Calendar/i })).toBeTruthy();
    expect(screen.getByRole("link", { name: /Emergency 112 \/ 108/i })).toBeTruthy();
  });
});

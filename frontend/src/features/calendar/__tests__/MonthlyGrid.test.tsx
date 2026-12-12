import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LanguageProvider } from "../../../hooks/useLanguage.tsx";
import type { MonthlyCalendarResponse } from "../../../types/api.ts";
import { MonthlyGrid } from "../MonthlyGrid.tsx";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

const SAMPLE_MONTH: MonthlyCalendarResponse = {
  year: 2027,
  month: 7,
  district_slug: "puri",
  district_name: { en: "Puri", od: "ପୁରୀ" },
  odia_months_spanned: [{ en: "Ashadha", od: "ଆଷାଢ଼" }],
  odia_sal: 1434,
  days: [
    {
      gregorian_date: "2027-07-05",
      day: 5,
      weekday_index: 0, // Monday -> column 1
      odia_solar_month: { en: "Ashadha", od: "ଆଷାଢ଼" },
      odia_solar_day: 20,
      odia_solar_day_od: "୨୦",
      odia_lunar_month: { en: "Ashadha", od: "ଆଷାଢ଼" },
      paksha_key: "shukla",
      tithi: { en: "Dwitiya", od: "ଦ୍ୱିତୀୟା" },
      tithi_index: 2,
      is_purnima: false,
      is_amavasya: false,
      is_ekadashi: false,
      is_sankranti: false,
      festivals: [
        {
          slug: "rath-yatra",
          name: { en: "Rath Yatra", od: "ରଥଯାତ୍ରା" },
          category: "major_festival",
          is_major: true,
          is_government_holiday: true,
        },
      ],
      lunar_observances: [],
    },
  ],
};

describe("MonthlyGrid", () => {
  it("renders festival badge and calls onSelectDate when a day cell is clicked", () => {
    const onSelectDate = vi.fn();

    render(
      <LanguageProvider>
        <MonthlyGrid
          calendar={SAMPLE_MONTH}
          selectedDate="2027-07-05"
          todayIso="2027-07-01"
          onSelectDate={onSelectDate}
          onPrevMonth={vi.fn()}
          onNextMonth={vi.fn()}
          onJumpToday={vi.fn()}
        />
      </LanguageProvider>
    );

    expect(screen.getByText("Rath Yatra")).toBeTruthy();
    fireEvent.click(screen.getByText("Rath Yatra"));
    expect(onSelectDate).toHaveBeenCalledWith("2027-07-05");
  });
});

import { afterEach, describe, expect, it, vi } from "vitest";
import { getCachedMonthCalendar } from "../calendarCache.ts";
import { api } from "../api.ts";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("calendarCache", () => {
  it("falls back cleanly to network API when IndexedDB is unavailable", async () => {
    const mockMonth = {
      year: 2027,
      month: 7,
      district_slug: "puri",
      district_name: { en: "Puri", od: "ପୁରୀ" },
      odia_months_spanned: [{ en: "Ashadha", od: "ଆଷାଢ଼" }],
      odia_sal: 1434,
      days: [],
    };
    const spy = vi.spyOn(api, "getMonthCalendar").mockResolvedValue(mockMonth);

    const res = await getCachedMonthCalendar(2027, 7, "puri");
    expect(spy).toHaveBeenCalledWith(2027, 7, "puri");
    expect(res.data.year).toBe(2027);
    expect(res.fromOfflineCache).toBe(false);
  });
});

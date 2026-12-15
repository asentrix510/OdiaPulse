import { describe, expect, it } from "vitest";
import { CloudMoon, Moon, Sun } from "lucide-react";
import { getWeatherVisual, isNightInOdisha } from "../weatherVisual.ts";

describe("weatherVisual day/night awareness", () => {
  it("detects nighttime in IST after sunset (20:45 IST)", () => {
    // 20:45 IST === 15:15 UTC
    const nightDate = new Date("2026-12-15T15:15:00Z");
    expect(
      isNightInOdisha({ sunrise: "06:15", sunset: "17:10", now: nightDate })
    ).toBe(true);

    const clearNight = getWeatherVisual("Clear sky", 0, {
      sunrise: "06:15",
      sunset: "17:10",
      now: nightDate,
    });
    expect(clearNight.isNight).toBe(true);
    expect(clearNight.Icon).toBe(Moon);
    expect(clearNight.image).toBe("/images/briefing/chilika-boat.jpg");

    const cloudyNight = getWeatherVisual("Partly cloudy", 15, {
      sunrise: "06:15",
      sunset: "17:10",
      now: nightDate,
    });
    expect(cloudyNight.isNight).toBe(true);
    expect(cloudyNight.Icon).toBe(CloudMoon);
  });

  it("detects daytime in IST between sunrise and sunset (11:00 IST)", () => {
    // 11:00 IST === 05:30 UTC
    const dayDate = new Date("2026-12-15T05:30:00Z");
    const clearDay = getWeatherVisual("Clear sky", 0, {
      sunrise: "06:15",
      sunset: "17:10",
      now: dayDate,
    });
    expect(clearDay.isNight).toBe(false);
    expect(clearDay.Icon).toBe(Sun);
    expect(clearDay.image).toBe("/images/weather/sunny.jpg");
  });
});

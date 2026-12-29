import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LanguageProvider } from "../../../hooks/useLanguage.tsx";
import { LocalityProvider } from "../../../hooks/useLocality.tsx";
import { ThemeProvider } from "../../../hooks/useTheme.tsx";
import { Navbar } from "../../layout/Navbar.tsx";
import RubberSegment from "../RubberSegment.tsx";

afterEach(() => {
  cleanup();
});

function PathObserver() {
  const location = useLocation();
  return <div data-testid="upper-path">{location.pathname}</div>;
}

describe("RubberSegment", () => {
  it("renders segments, commits clicks and arrow keys, and calls onChange", () => {
    const onChange = vi.fn();
    render(
      <RubberSegment
        items={["Day", "Week", "Month", "Year"]}
        defaultValue="Week"
        onChange={onChange}
      />
    );

    const weekBtn = screen.getByRole("radio", { name: "Week" });
    const monthBtn = screen.getByRole("radio", { name: "Month" });
    expect(weekBtn.getAttribute("aria-checked")).toBe("true");

    fireEvent.click(monthBtn);
    expect(monthBtn.getAttribute("aria-checked")).toBe("true");
    expect(onChange).toHaveBeenCalledWith("Month", 2);

    monthBtn.focus();
    fireEvent.keyDown(monthBtn, { key: "ArrowLeft" });
    expect(weekBtn.getAttribute("aria-checked")).toBe("true");
    expect(onChange).toHaveBeenLastCalledWith("Week", 1);
  });
});

describe("Navbar with RubberSegment", () => {
  it("keeps original upper nav text, icon sizes, subroute highlighting, and navigates smoothly", () => {
    render(
      <ThemeProvider>
        <LanguageProvider>
          <LocalityProvider>
            <MemoryRouter initialEntries={["/calendar"]}>
              <Routes>
                <Route path="*" element={<PathObserver />} />
              </Routes>
              <Navbar onOpenNotifications={vi.fn()} />
            </MemoryRouter>
          </LocalityProvider>
        </LanguageProvider>
      </ThemeProvider>
    );

    const expectedLabels = [
      "Daily Briefing",
      "Odia Calendar",
      "Festivals",
      "Odisha News",
      "Jobs",
      "Weather",
      "Utility Hub",
    ];

    for (const label of expectedLabels) {
      const radio = screen.getByRole("radio", { name: label });
      expect(radio).toBeTruthy();
      const icon = radio.querySelector("svg");
      expect(icon?.getAttribute("class")).toContain("h-4 w-4");
    }

    const calendarBtn = screen.getByRole("radio", { name: "Odia Calendar" });
    expect(calendarBtn.getAttribute("aria-checked")).toBe("true");

    const festivalsBtn = screen.getByRole("radio", { name: "Festivals" });
    fireEvent.click(festivalsBtn);

    expect(screen.getByTestId("upper-path").textContent).toBe("/festivals");
    expect(festivalsBtn.getAttribute("aria-checked")).toBe("true");
  });
});

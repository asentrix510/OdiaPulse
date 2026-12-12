import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LanguageProvider } from "../../../hooks/useLanguage.tsx";
import { LocalityProvider } from "../../../hooks/useLocality.tsx";
import { DistrictDropdown } from "../DistrictDropdown.tsx";

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});

describe("DistrictDropdown", () => {
  it("allows selecting any Odisha district manually even if API is offline", () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new Error("offline"))));

    render(
      <LanguageProvider>
        <LocalityProvider>
          <DistrictDropdown />
        </LocalityProvider>
      </LanguageProvider>
    );

    const trigger = screen.getByRole("button", { name: /select locality/i });
    expect(trigger.textContent).toContain("Khordha");

    fireEvent.click(trigger);

    const puriOption = screen.getByRole("option", { name: /Puri/i });
    fireEvent.click(puriOption);

    expect(trigger.textContent).toContain("Puri");
    expect(localStorage.getItem("odiapulse.district")).toBe("puri");
  });
});

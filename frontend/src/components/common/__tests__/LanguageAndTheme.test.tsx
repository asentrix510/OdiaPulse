import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { LanguageProvider, useLanguage } from "../../../hooks/useLanguage.tsx";
import { ThemeProvider } from "../../../hooks/useTheme.tsx";
import { LanguageToggle } from "../LanguageToggle.tsx";
import { ThemeToggle } from "../ThemeToggle.tsx";

afterEach(() => {
  cleanup();
  localStorage.clear();
  document.documentElement.classList.remove("dark");
  document.documentElement.lang = "en";
});

function BrandProbe() {
  const { t } = useLanguage();
  return <span data-testid="brand">{t.brand.name}</span>;
}

describe("LanguageToggle and ThemeToggle", () => {
  it("switches between English and Odia without reload and updates document.lang", () => {
    render(
      <LanguageProvider>
        <LanguageToggle />
        <BrandProbe />
      </LanguageProvider>
    );

    expect(screen.getByTestId("brand").textContent).toBe("OdiaPulse");
    expect(document.documentElement.lang).toBe("en");

    fireEvent.click(screen.getByRole("button", { name: /switch to odia/i }));

    expect(screen.getByTestId("brand").textContent).toBe("ଓଡ଼ିଆ ପଲ୍ସ");
    expect(document.documentElement.lang).toBe("od");
    expect(localStorage.getItem("odiapulse.lang")).toBe("od");
  });

  it("toggles light and dark mode on documentElement", () => {
    render(
      <LanguageProvider>
        <ThemeProvider>
          <ThemeToggle />
        </ThemeProvider>
      </LanguageProvider>
    );

    const btn = screen.getByRole("button");
    expect(document.documentElement.classList.contains("dark")).toBe(false);

    fireEvent.click(btn);
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem("odiapulse.theme")).toBe("dark");
  });
});

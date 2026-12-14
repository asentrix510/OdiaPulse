import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_MOBILE_NAV_ITEMS,
  MobileBottomNav,
} from "../MobileBottomNav.tsx";
import {
  EXTENDED_MOBILE_NAV_ITEMS,
  MobileNavDemoPage,
} from "../../../features/nav-demo/MobileNavDemoPage.tsx";
import { LanguageProvider } from "../../../hooks/useLanguage.tsx";
import { ThemeProvider } from "../../../hooks/useTheme.tsx";
import { MobileNav } from "../MobileNav.tsx";

afterEach(() => {
  cleanup();
});

describe("MobileBottomNav", () => {
  it("renders default items (Home, Search, Analytics, History, Profile) with accessible nav landmark", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <MobileBottomNav />
      </MemoryRouter>
    );

    const nav = screen.getByRole("navigation", { name: "Mobile navigation" });
    expect(nav).toBeTruthy();

    for (const item of DEFAULT_MOBILE_NAV_ITEMS) {
      const link = screen.getByRole("link", { name: item.label });
      expect(link.getAttribute("href")).toBe(item.to);
    }

    const homeLink = screen.getByRole("link", { name: "Home" });
    expect(homeLink.getAttribute("aria-current")).toBe("page");
  });

  it("applies distinct theme styles for dark, light, and dark-pill", () => {
    const { rerender } = render(
      <MobileBottomNav theme="dark" activeId="home" onItemSelect={vi.fn()} />
    );

    let nav = screen.getByRole("navigation");
    expect(nav.getAttribute("data-theme")).toBe("dark");
    expect(nav.className).toContain("bg-[#161618]");
    let activeLink = screen.getByRole("link", { name: "Home" });
    expect(activeLink.querySelector("span")?.className).toContain("bg-white");

    rerender(
      <MobileBottomNav theme="light" activeId="search" onItemSelect={vi.fn()} />
    );
    nav = screen.getByRole("navigation");
    expect(nav.getAttribute("data-theme")).toBe("light");
    expect(nav.className).toContain("bg-white");
    activeLink = screen.getByRole("link", { name: "Search" });
    expect(activeLink.className).toContain("text-blue-600");

    rerender(
      <MobileBottomNav
        theme="dark-pill"
        activeId="analytics"
        onItemSelect={vi.fn()}
      />
    );
    nav = screen.getByRole("navigation");
    expect(nav.getAttribute("data-theme")).toBe("dark-pill");
    expect(nav.className).toContain("bg-[#161618]");
    activeLink = screen.getByRole("link", { name: "Analytics" });
    expect(activeLink.className).toContain("bg-blue-500/15");
    expect(activeLink.className).toContain("text-blue-400");
  });

  it("supports 20+ items with horizontal scrolling layout and controlled selection", () => {
    const onSelect = vi.fn();
    render(
      <MobileBottomNav
        items={EXTENDED_MOBILE_NAV_ITEMS}
        theme="dark-pill"
        activeId="home"
        onItemSelect={onSelect}
      />
    );

    const links = screen.getAllByRole("link");
    expect(links.length).toBeGreaterThanOrEqual(20);
    expect(links.length).toBe(EXTENDED_MOBILE_NAV_ITEMS.length);

    const list = screen.getByRole("list");
    expect(list.className).toContain("flex-nowrap");
    expect(list.parentElement?.className).toContain("overflow-x-auto");

    const settingsLink = screen.getByRole("link", { name: "Settings" });
    fireEvent.click(settingsLink);
    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: "settings", label: "Settings" })
    );
  });

  it("supports ArrowRight, ArrowLeft, Home, and End keyboard navigation", () => {
    render(
      <MobileBottomNav theme="dark" activeId="home" onItemSelect={vi.fn()} />
    );

    const homeLink = screen.getByRole("link", { name: "Home" });
    const searchLink = screen.getByRole("link", { name: "Search" });
    const profileLink = screen.getByRole("link", { name: "Profile" });

    homeLink.focus();
    expect(document.activeElement).toBe(homeLink);

    fireEvent.keyDown(homeLink, { key: "ArrowRight" });
    expect(document.activeElement).toBe(searchLink);

    fireEvent.keyDown(searchLink, { key: "End" });
    expect(document.activeElement).toBe(profileLink);

    fireEvent.keyDown(profileLink, { key: "Home" });
    expect(document.activeElement).toBe(homeLink);

    fireEvent.keyDown(homeLink, { key: "ArrowLeft" });
    expect(document.activeElement).toBe(profileLink);
  });
});

describe("MobileNavDemoPage", () => {
  it("renders all three theme previews and lets user switch active item and 25-item mode", () => {
    render(<MobileNavDemoPage />);

    expect(
      screen.getByRole("navigation", { name: "Dark mobile navigation preview" })
    ).toBeTruthy();
    expect(
      screen.getByRole("navigation", { name: "Light mobile navigation preview" })
    ).toBeTruthy();
    expect(
      screen.getByRole("navigation", {
        name: "Dark with active pill mobile navigation preview",
      })
    ).toBeTruthy();

    const analyticsLinks = screen.getAllByRole("link", { name: "Analytics" });
    fireEvent.click(analyticsLinks[0]);
    for (const link of screen.getAllByRole("link", { name: "Analytics" })) {
      expect(link.getAttribute("aria-current")).toBe("page");
    }

    fireEvent.click(
      screen.getByRole("button", { name: "25 Menu Items (Scrollable)" })
    );
    expect(screen.getAllByRole("link", { name: "Settings" }).length).toBe(3);
  });
});

describe("MobileNav integration", () => {
  it("uses the dark white-circle theme in both light and dark app modes", () => {
    localStorage.setItem("odiapulse.theme", "light");
    const { rerender } = render(
      <ThemeProvider key="light">
        <LanguageProvider>
          <MemoryRouter initialEntries={["/"]}>
            <MobileNav />
          </MemoryRouter>
        </LanguageProvider>
      </ThemeProvider>
    );

    const navLight = screen.getByRole("navigation", { name: "Mobile navigation" });
    expect(navLight.getAttribute("data-theme")).toBe("dark");

    localStorage.setItem("odiapulse.theme", "dark");
    rerender(
      <ThemeProvider key="dark">
        <LanguageProvider>
          <MemoryRouter initialEntries={["/"]}>
            <MobileNav />
          </MemoryRouter>
        </LanguageProvider>
      </ThemeProvider>
    );

    const navDark = screen.getByRole("navigation", { name: "Mobile navigation" });
    expect(navDark.getAttribute("data-theme")).toBe("dark");
  });
});

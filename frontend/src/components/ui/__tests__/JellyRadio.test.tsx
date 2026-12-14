import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LanguageProvider } from "../../../hooks/useLanguage.tsx";
import { MobileNav } from "../../layout/MobileNav.tsx";
import JellyRadio from "../JellyRadio.tsx";

afterEach(() => {
  cleanup();
});

function PathObserver() {
  const location = useLocation();
  return <div data-testid="current-path">{location.pathname}</div>;
}

describe("JellyRadio", () => {
  it("renders chips, handles uncontrolled selection, keyboard arrows, and disabled items", () => {
    const onChange = vi.fn();
    render(
      <JellyRadio
        items={[
          { value: "list", label: "List" },
          { value: "grid", label: "Grid" },
          { value: "map", label: "Map", disabled: true },
        ]}
        defaultValue="list"
        onChange={onChange}
      />
    );

    const listBtn = screen.getByRole("radio", { name: "List" });
    const gridBtn = screen.getByRole("radio", { name: "Grid" });
    const mapBtn = screen.getByRole("radio", { name: "Map" });

    expect(listBtn.getAttribute("aria-checked")).toBe("true");
    expect((mapBtn as HTMLButtonElement).disabled).toBe(true);

    fireEvent.click(gridBtn);
    expect(gridBtn.getAttribute("aria-checked")).toBe("true");
    expect(onChange).toHaveBeenCalledWith("grid", 1);

    // ArrowRight skips disabled "Map" and wraps back to "List"
    gridBtn.focus();
    fireEvent.keyDown(gridBtn, { key: "ArrowRight" });
    expect(listBtn.getAttribute("aria-checked")).toBe("true");
    expect(onChange).toHaveBeenLastCalledWith("list", 0);
  });
});

describe("MobileNav with JellyRadio", () => {
  it("highlights active route, supports subroute matching, and navigates when a jelly pill is clicked", () => {
    render(
      <LanguageProvider>
        <MemoryRouter initialEntries={["/festivals/raja-parba"]}>
          <Routes>
            <Route path="*" element={<PathObserver />} />
          </Routes>
          <MobileNav />
        </MemoryRouter>
      </LanguageProvider>
    );

    const festivalsRadio = screen.getByRole("radio", { name: "Festivals" });
    expect(festivalsRadio.getAttribute("aria-checked")).toBe("true");
    expect(festivalsRadio.getAttribute("title")).toBe("Festivals");
    expect(festivalsRadio.querySelector(".jelly-radio__label")).toBeNull();

    const newsRadio = screen.getByRole("radio", { name: "Odisha News" });
    expect(newsRadio.getAttribute("title")).toBe("Odisha News");
    expect(newsRadio.textContent).toBe("Odisha News");

    const tooltip = newsRadio.querySelector("[data-visible]");
    expect(tooltip?.getAttribute("data-visible")).toBe("false");
    fireEvent.mouseEnter(newsRadio);
    expect(tooltip?.getAttribute("data-visible")).toBe("true");
    fireEvent.mouseLeave(newsRadio);
    expect(tooltip?.getAttribute("data-visible")).toBe("false");

    fireEvent.click(newsRadio);

    expect(screen.getByTestId("current-path").textContent).toBe("/news");
    expect(newsRadio.getAttribute("aria-checked")).toBe("true");
  });
});

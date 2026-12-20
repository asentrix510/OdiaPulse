import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import AccordionGallery from "../AccordionGallery.tsx";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const SAMPLE_ITEMS = [
  { image: "https://example.com/1.jpg", label: "Lingaraja Temple", subtitle: "Wikimedia Commons", badge: 1, link: "https://en.wikipedia.org/wiki/Lingaraja_Temple" },
  { image: "https://example.com/2.jpg", label: "Dhauli Stupa", subtitle: "Wikimedia Commons", badge: 2, link: "https://en.wikipedia.org/wiki/Dhauli" },
  { image: "https://example.com/3.jpg", label: "Udayagiri Caves", subtitle: "Wikimedia Commons", badge: 3, link: "https://en.wikipedia.org/wiki/Udayagiri" },
];

describe("AccordionGallery", () => {
  it("renders panels with defaultIndex active and switches on hover, click, and arrow keys", () => {
    render(<AccordionGallery items={SAMPLE_ITEMS} defaultIndex={1} trigger="hover" />);

    const panels = screen.getAllByRole("listitem");
    expect(panels).toHaveLength(3);
    expect(panels[1].getAttribute("aria-current")).toBe("true");

    fireEvent.mouseEnter(panels[0]);
    expect(panels[0].getAttribute("aria-current")).toBe("true");

    fireEvent.keyDown(panels[0], { key: "ArrowRight" });
    expect(panels[1].getAttribute("aria-current")).toBe("true");

    fireEvent.click(panels[2]);
    expect(panels[2].getAttribute("aria-current")).toBe("true");
  });

  it("uses vertical animated stack on mobile, expands on tap without redirecting, and only redirects via Open button", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("639px"),
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    render(<AccordionGallery items={SAMPLE_ITEMS} defaultIndex={1} trigger="hover" />);

    const list = screen.getByRole("list");
    expect(list.className).toContain("flex-col");

    const panels = screen.getAllByRole("listitem");
    expect(panels[1].getAttribute("aria-current")).toBe("true");
    // Panels themselves must be non-link divs so tapping never redirects
    expect(panels[0].tagName).toBe("DIV");
    expect(panels[1].tagName).toBe("DIV");

    // Simulate mobile touch tap on collapsed panel -> expands smoothly without navigating
    fireEvent.pointerDown(panels[0]);
    fireEvent.focus(panels[0]);
    fireEvent.click(panels[0]);
    expect(panels[0].getAttribute("aria-current")).toBe("true");

    // Dedicated external redirect button appears ONLY on the active panel
    const openLink = screen.getByRole("link", { name: "Open Lingaraja Temple" });
    expect(openLink.getAttribute("href")).toBe("https://en.wikipedia.org/wiki/Lingaraja_Temple");
    expect(openLink.getAttribute("target")).toBe("_blank");

    vi.unstubAllGlobals();
  });

  it("retries Wikimedia images through proxy once before falling back to placeholder", () => {
    const wikiUrl = "https://upload.wikimedia.org/wikipedia/commons/b/bd/ShantiSthupa_Dhauli.jpg";
    render(
      <AccordionGallery
        items={[{ image: wikiUrl, label: "Dhauli Stupa", badge: 1, link: "https://en.wikipedia.org/wiki/Dhauli" }]}
        defaultIndex={0}
      />
    );

    const img = screen.getByRole("img", { name: "Dhauli Stupa" }) as HTMLImageElement;
    expect(img.getAttribute("src")).toBe(wikiUrl);

    // First failure retries via backend proxy
    fireEvent.error(img);
    expect(img.getAttribute("src")).toContain("/media/proxy?url=");

    // Second failure removes broken img and shows placeholder cleanly
    fireEvent.error(img);
    expect(screen.queryByRole("img", { name: "Dhauli Stupa" })).toBeNull();
  });
});

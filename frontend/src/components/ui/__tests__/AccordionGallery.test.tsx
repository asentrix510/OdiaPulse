import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import AccordionGallery from "../AccordionGallery.tsx";

afterEach(() => {
  cleanup();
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
});

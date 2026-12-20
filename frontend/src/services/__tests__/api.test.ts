import { afterEach, describe, expect, it, vi } from "vitest";
import {
  api,
  getProxiedMediaUrl,
  handleMediaImgError,
  invalidateApiCache,
  peekApiCache,
  resolveApiBase,
  resolveMediaUrl,
} from "../api.ts";

afterEach(() => {
  invalidateApiCache();
  vi.restoreAllMocks();
});

describe("resolveApiBase", () => {
  it("falls back to relative /api/v1 when VITE_API_BASE_URL is unset", () => {
    expect(resolveApiBase(undefined)).toBe("/api/v1");
    expect(resolveApiBase("")).toBe("/api/v1");
    expect(resolveApiBase("   ")).toBe("/api/v1");
  });

  it("appends /api/v1 cleanly to origin URLs without duplicating it", () => {
    expect(resolveApiBase("https://api.odiapulse.in")).toBe("https://api.odiapulse.in/api/v1");
    expect(resolveApiBase("https://api.odiapulse.in/")).toBe("https://api.odiapulse.in/api/v1");
    expect(resolveApiBase("https://api.odiapulse.in/api/v1/")).toBe(
      "https://api.odiapulse.in/api/v1"
    );
  });
});

describe("api GET caching and preflight avoidance", () => {
  it("omits Content-Type on GET requests and serves warm responses from cache", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ total: 0, items: [] }), { status: 200 })
    );
    vi.stubGlobal("fetch", fetchMock);

    await api.getFestivals();
    await api.getFestivals();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(init.headers).toBeUndefined();
    expect(peekApiCache("/festivals")?.isFresh).toBe(true);
  });
});

describe("media URL resolution and proxy fallback", () => {
  it("returns direct HTTPS media URLs and only proxies on error fallback", () => {
    const wikiUrl = "https://upload.wikimedia.org/wikipedia/commons/b/bd/ShantiSthupa_Dhauli.jpg";
    expect(resolveMediaUrl(wikiUrl)).toBe(wikiUrl);
    expect(resolveMediaUrl("/images/weather/sunny.jpg")).toBe("/images/weather/sunny.jpg");
    expect(resolveMediaUrl("javascript:alert(1)")).toBeNull();
    expect(
      resolveMediaUrl("https://api.openverse.org/v1/images/3288056c-5de2-418f-821e-aa1ec491bec2/thumb/")
    ).toBeNull();
    expect(getProxiedMediaUrl(wikiUrl)).toContain("/media/proxy?url=");
    expect(getProxiedMediaUrl("https://images.pexels.com/photos/123.jpg")).toBeNull();

    const img = document.createElement("img");
    img.src = wikiUrl;
    handleMediaImgError(img, wikiUrl);
    expect(img.src).toContain("/media/proxy?url=");
    expect(img.dataset.mediaProxyTried).toBe("1");

    handleMediaImgError(img, wikiUrl);
    expect(img.style.display).toBe("none");
  });
});

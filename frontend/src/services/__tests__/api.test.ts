import { afterEach, describe, expect, it, vi } from "vitest";
import { api, invalidateApiCache, peekApiCache, resolveApiBase } from "../api.ts";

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

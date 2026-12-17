import { describe, expect, it } from "vitest";
import { resolveApiBase } from "../api.ts";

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

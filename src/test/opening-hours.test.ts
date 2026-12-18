import { describe, expect, it } from "vitest";

import { indoreClock, isOpenAt } from "@/lib/opening-hours";

// Indore is UTC+5:30, so 10:00 IST is 04:30 UTC and 23:00 IST is 17:30 UTC.
const at = (utc: string) => new Date(`2026-12-15T${utc}:00Z`);

describe("opening hours (10 AM to 11 PM, Indore time)", () => {
  it("is closed just before 10 AM", () => {
    expect(isOpenAt(at("04:29"))).toBe(false);
  });

  it("opens at 10 AM", () => {
    expect(isOpenAt(at("04:30"))).toBe(true);
  });

  it("is open just before 11 PM", () => {
    expect(isOpenAt(at("17:29"))).toBe(true);
  });

  it("closes at 11 PM", () => {
    expect(isOpenAt(at("17:30"))).toBe(false);
  });

  it("shows Indore clock time", () => {
    expect(indoreClock(at("19:00"))).toBe("00:30");
  });
});

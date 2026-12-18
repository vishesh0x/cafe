import { describe, expect, it } from "vitest";

import {
  bookingSlots,
  indoreToday,
  makeCode,
  slotHasCapacity,
  validateBooking,
} from "@/lib/booking";

const valid = {
  name: "Meera Joshi",
  phone: "9812345678",
  date: "2026-12-20",
  time: "19:00",
  guests: 2,
  seating: "rooftop",
};

describe("booking validation", () => {
  it("accepts a valid booking", () => {
    expect(validateBooking(valid, "2026-12-18")).toBeNull();
  });

  it("rejects past dates, bad times and oversized parties", () => {
    expect(validateBooking({ ...valid, date: "2026-12-17" }, "2026-12-18")).toMatch(/passed/);
    expect(validateBooking({ ...valid, time: "23:30" }, "2026-12-18")).toMatch(/10 AM/);
    expect(validateBooking({ ...valid, guests: 12 }, "2026-12-18")).toMatch(/1 to 8/);
    expect(validateBooking({ ...valid, seating: "balcony" }, "2026-12-18")).toMatch(/seating/);
  });

  it("offers slots inside opening hours", () => {
    const slots = bookingSlots();
    expect(slots[0]).toBe("10:00");
    expect(slots.at(-1)).toBe("22:00");
    expect(slots).toContain("19:30");
  });

  it("checks slot capacity per seating area", () => {
    expect(slotHasCapacity("window", 6, 2)).toBe(true);
    expect(slotHasCapacity("window", 7, 2)).toBe(false);
    expect(slotHasCapacity("rooftop", 0, 8)).toBe(true);
  });

  it("computes today in Indore time", () => {
    expect(indoreToday(new Date("2026-12-18T20:00:00Z"))).toBe("2026-12-19");
    expect(indoreToday(new Date("2026-12-18T10:00:00Z"))).toBe("2026-12-18");
  });

  it("makes readable codes", () => {
    expect(makeCode("PP", () => 0)).toBe("PP-AAAAAA");
  });
});

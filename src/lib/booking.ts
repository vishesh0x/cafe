import { CLOSE_MINUTE, OPEN_MINUTE } from "./opening-hours";

export const SEATING_OPTIONS = [
  { id: "indoor", label: "Indoor", capacity: 24 },
  { id: "rooftop", label: "Rooftop", capacity: 16 },
  { id: "window", label: "Window corner", capacity: 8 },
] as const;

export type SeatingId = (typeof SEATING_OPTIONS)[number]["id"];

export function seatingCapacity(seating: string): number {
  return SEATING_OPTIONS.find((s) => s.id === seating)?.capacity ?? 0;
}

export function seatingLabel(seating: string): string {
  return SEATING_OPTIONS.find((s) => s.id === seating)?.label ?? seating;
}

/** Bookable start times every 30 minutes, last seating one hour before close. */
export function bookingSlots(): string[] {
  const slots: string[] = [];
  for (let minute = OPEN_MINUTE; minute <= CLOSE_MINUTE - 60; minute += 30) {
    const hh = String(Math.floor(minute / 60)).padStart(2, "0");
    const mm = String(minute % 60).padStart(2, "0");
    slots.push(`${hh}:${mm}`);
  }
  return slots;
}

export function formatTimeLabel(time: string): string {
  const [hh = 0, mm = 0] = time.split(":").map(Number);
  const suffix = hh >= 12 ? "PM" : "AM";
  const hour12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${hour12}:${String(mm).padStart(2, "0")} ${suffix}`;
}

/** Today in Indore (IST, UTC+5:30) as YYYY-MM-DD. */
export function indoreToday(now: Date = new Date()): string {
  const shifted = new Date(now.getTime() + 330 * 60_000);
  return shifted.toISOString().slice(0, 10);
}

export type BookingInput = {
  name: string;
  phone: string;
  date: string;
  time: string;
  guests: number;
  seating: string;
};

export function validateBooking(input: BookingInput, today: string = indoreToday()): string | null {
  if (input.name.trim().length < 2) return "Please add your name.";
  if (!/^[+\d][\d\s-]{7,14}$/.test(input.phone.trim())) {
    return "Please add a valid phone number.";
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) return "Please pick a date.";
  if (input.date < today) return "That date has already passed. Pick a day ahead.";
  const maxDate = new Date(`${today}T00:00:00Z`);
  maxDate.setUTCDate(maxDate.getUTCDate() + 30);
  if (input.date > maxDate.toISOString().slice(0, 10)) {
    return "Bookings open 30 days ahead. Pick a closer date.";
  }
  if (!bookingSlots().includes(input.time)) {
    return "Pick a time between 10 AM and 10 PM.";
  }
  if (!Number.isInteger(input.guests) || input.guests < 1 || input.guests > 8) {
    return "Tables seat 1 to 8 guests. For larger groups, write to us.";
  }
  if (seatingCapacity(input.seating) === 0) return "Pick a seating area.";
  return null;
}

/** True when adding `guests` stays within the seating capacity for a slot. */
export function slotHasCapacity(
  seating: string,
  alreadyBookedGuests: number,
  guests: number,
): boolean {
  return alreadyBookedGuests + guests <= seatingCapacity(seating);
}

const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function makeCode(prefix: string, random: () => number = Math.random): string {
  let suffix = "";
  for (let i = 0; i < 6; i++) {
    suffix += CODE_ALPHABET[Math.floor(random() * CODE_ALPHABET.length)];
  }
  return `${prefix}-${suffix}`;
}

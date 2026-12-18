// The cafe is open every day from 10:00 to 23:00, Indore time (IST, UTC+5:30).
export const OPEN_MINUTE = 10 * 60;
export const CLOSE_MINUTE = 23 * 60;
const IST_OFFSET_MINUTES = 330;

/** Minutes since midnight in Indore for the given instant. */
export function indoreMinutes(date: Date): number {
  const utc = date.getUTCHours() * 60 + date.getUTCMinutes();
  return (utc + IST_OFFSET_MINUTES) % 1440;
}

export function isOpenAt(date: Date): boolean {
  const m = indoreMinutes(date);
  return m >= OPEN_MINUTE && m < CLOSE_MINUTE;
}

/** Indore clock time as HH:MM. */
export function indoreClock(date: Date): string {
  const m = indoreMinutes(date);
  const hh = String(Math.floor(m / 60)).padStart(2, "0");
  const mm = String(m % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}

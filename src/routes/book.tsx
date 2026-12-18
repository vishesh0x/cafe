import { Link, createFileRoute } from "@tanstack/react-router";
import { CalendarCheck } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";

import { buttonAccent, buttonOutline, fieldClass } from "@/components/site/Brand";
import { PageHeader, SiteShell } from "@/components/site/SiteShell";
import { createBooking } from "@/lib/api.functions";
import {
  SEATING_OPTIONS,
  bookingSlots,
  formatTimeLabel,
  indoreToday,
  seatingLabel,
  validateBooking,
} from "@/lib/booking";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/book")({
  head: () => ({
    meta: [
      { title: "Book a table | Pesto & Pine, Indore" },
      {
        name: "description",
        content: "Reserve indoor, rooftop or window seating at Pesto & Pine, Vijay Nagar, Indore.",
      },
    ],
  }),
  component: BookPage,
});

function BookPage() {
  const today = useMemo(() => indoreToday(), []);
  const maxDate = useMemo(() => {
    const date = new Date(`${today}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + 30);
    return date.toISOString().slice(0, 10);
  }, [today]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState(today);
  const [time, setTime] = useState("19:00");
  const [guests, setGuests] = useState(2);
  const [seating, setSeating] = useState<string>("rooftop");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [code, setCode] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const input = { name, phone, date, time, guests, seating };
    const problem = validateBooking(input, today);
    if (problem) {
      setError(problem);
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const result = await createBooking({ data: { ...input, note } });
      setCode(result.code);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not book that table. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const prettyDate = new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <SiteShell>
      <PageHeader
        title="Book a table"
        intro="Choose your corner and we will keep it warm. In this sample your booking is saved to the demo database, and the owner sees it in the admin right away."
      />
      <section className="mx-auto max-w-[1400px] px-5 pt-10 pb-24 sm:px-8 sm:pb-32">
        {code ? (
          <div className="mx-auto max-w-2xl rounded-2xl bg-primary p-8 text-primary-foreground sm:p-12">
            <CalendarCheck className="size-12 text-accent" />
            <h2 className="display mt-6 text-5xl">Table requested</h2>
            <p className="mt-4 text-lg text-primary-muted">
              {name}, your {seatingLabel(seating).toLowerCase()} table for {guests} is requested for{" "}
              {prettyDate} at {formatTimeLabel(time)}.
            </p>
            <p className="mt-6 inline-block rounded-full bg-accent px-4 py-2 font-bold text-accent-foreground">
              Booking code {code}
            </p>
            <p className="mt-6 text-primary-muted">
              This is a simulated booking in a Virek Studio sample, so no real table is held. In a
              live cafe site, the owner confirms from the admin and you get a message.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/menu" className={buttonAccent}>
                Browse the menu
              </Link>
              <button
                type="button"
                onClick={() => setCode(null)}
                className={`${buttonOutline} border-primary-foreground/40 text-primary-foreground hover:bg-primary-foreground hover:text-primary`}
              >
                Book another table
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={onSubmit}
            className="mx-auto grid max-w-4xl gap-8 rounded-2xl bg-accent p-6 text-accent-foreground sm:p-10"
          >
            <fieldset>
              <legend className="display text-3xl">Where would you like to sit?</legend>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {SEATING_OPTIONS.map((option) => (
                  <label
                    key={option.id}
                    className={cn(
                      "cursor-pointer rounded-2xl border-2 p-5 transition-colors duration-150",
                      seating === option.id
                        ? "border-primary bg-background text-foreground"
                        : "border-accent-foreground/25 hover:border-accent-foreground/60",
                    )}
                  >
                    <input
                      type="radio"
                      name="seating"
                      value={option.id}
                      checked={seating === option.id}
                      onChange={() => setSeating(option.id)}
                      className="sr-only"
                    />
                    <span className="display block text-2xl">{option.label}</span>
                    <span className="mt-1 block text-sm opacity-75">
                      {option.id === "rooftop"
                        ? "Fairy lights and evening air"
                        : option.id === "window"
                          ? "Books, cushions, quiet work"
                          : "Wood walls and warm light"}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block text-sm font-semibold">
                Date
                <input
                  required
                  type="date"
                  min={today}
                  max={maxDate}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className={fieldClass}
                />
              </label>
              <label className="block text-sm font-semibold">
                Time
                <select
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className={fieldClass}
                >
                  {bookingSlots().map((slot) => (
                    <option key={slot} value={slot}>
                      {formatTimeLabel(slot)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-semibold">
                Guests
                <select
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className={fieldClass}
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? "guest" : "guests"}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-semibold">
                Your name
                <input
                  required
                  maxLength={80}
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={fieldClass}
                />
              </label>
              <label className="block text-sm font-semibold">
                Phone
                <input
                  required
                  maxLength={20}
                  autoComplete="tel"
                  inputMode="tel"
                  placeholder="98XXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={fieldClass}
                />
              </label>
              <label className="block text-sm font-semibold sm:col-span-2">
                Anything we should know? <span className="font-normal opacity-70">(optional)</span>
                <input
                  maxLength={300}
                  placeholder="Birthday, high chair, quiet corner..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className={fieldClass}
                />
              </label>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-xl bg-background px-4 py-3 font-medium text-destructive"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center rounded-full bg-primary px-6 py-4 text-base font-semibold text-primary-foreground transition-transform duration-150 active:scale-[0.98] disabled:opacity-50"
            >
              {submitting ? "Booking your table..." : `Request table for ${prettyDate}`}
            </button>
          </form>
        )}
      </section>
    </SiteShell>
  );
}

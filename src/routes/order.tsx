import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";

import { buttonAccent, buttonDark, buttonOutline, fieldClass } from "@/components/site/Brand";
import { PageHeader, SiteShell } from "@/components/site/SiteShell";
import { createOrder } from "@/lib/api.functions";
import { useCart } from "@/lib/cart";
import { formatRupees } from "@/lib/cart-math";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/order")({
  head: () => ({
    meta: [
      { title: "Order pickup | Pesto & Pine, Indore" },
      {
        name: "description",
        content: "Order ahead for pickup at Pesto & Pine. Pay at the counter or with UPI.",
      },
    ],
  }),
  component: OrderPage,
});

const PICKUP_TIMES = [
  "As soon as possible (about 20 min)",
  "In 30 minutes",
  "In 45 minutes",
  "In 1 hour",
];

function OrderPage() {
  const { lines, subtotal, setQuantity, clear } = useCart();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [pickupTime, setPickupTime] = useState(PICKUP_TIMES[0]!);
  const [payment, setPayment] = useState<"counter" | "upi">("counter");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (name.trim().length < 2) return setError("Please add your name for pickup.");
    if (!/^[+\d][\d\s-]{7,14}$/.test(phone.trim())) {
      return setError("Please add a valid phone number.");
    }
    setSubmitting(true);
    setError(null);
    try {
      const result = await createOrder({
        data: {
          customerName: name,
          customerPhone: phone,
          pickupTime,
          paymentMethod: payment,
          note,
          lines: lines.map((line) => ({ itemId: line.itemId, quantity: line.quantity })),
        },
      });
      clear();
      await navigate({ to: "/order/$code", params: { code: result.code } });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not place the order. Try again.");
      setSubmitting(false);
    }
  }

  return (
    <SiteShell>
      <PageHeader
        title="Order pickup"
        intro="Skip the counter queue. Order here, pay at pickup or with UPI, and track your order as the kitchen works on it."
      />
      <section className="mx-auto max-w-[1400px] px-5 pt-10 pb-24 sm:px-8 sm:pb-32">
        {lines.length === 0 ? (
          <div className="mx-auto max-w-2xl rounded-2xl bg-secondary p-8 text-center sm:p-12">
            <ShoppingBag className="mx-auto size-12 text-primary" />
            <h2 className="display mt-6 text-4xl">Your tray is empty</h2>
            <p className="mx-auto mt-3 max-w-md text-muted-foreground">
              Add something tasty from the menu and it will show up here, ready for pickup.
            </p>
            <Link to="/menu" className={`${buttonAccent} mt-7`}>
              Browse the menu
            </Link>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_26rem]">
            <div className="rounded-2xl bg-secondary p-6 sm:p-8">
              <h2 className="display text-4xl">Your order</h2>
              <ul className="mt-7 divide-y divide-foreground/10">
                {lines.map((line) => (
                  <li key={line.itemId} className="flex items-center gap-4 py-5 first:pt-0">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{line.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatRupees(line.price)} each
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={`One less ${line.name}`}
                        onClick={() => setQuantity(line.itemId, line.quantity - 1)}
                        className="inline-flex size-9 items-center justify-center rounded-full border border-foreground/20 active:scale-95"
                      >
                        <Minus className="size-4" />
                      </button>
                      <span className="w-6 text-center font-bold tabular-nums">
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`One more ${line.name}`}
                        onClick={() => setQuantity(line.itemId, line.quantity + 1)}
                        className="inline-flex size-9 items-center justify-center rounded-full border border-foreground/20 active:scale-95"
                      >
                        <Plus className="size-4" />
                      </button>
                    </div>
                    <p className="w-20 text-right font-semibold tabular-nums">
                      {formatRupees(line.price * line.quantity)}
                    </p>
                    <button
                      type="button"
                      aria-label={`Remove ${line.name}`}
                      onClick={() => setQuantity(line.itemId, 0)}
                      className="inline-flex size-9 items-center justify-center rounded-full text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex items-center justify-between border-t border-foreground/15 pt-6 text-lg font-bold">
                <span>Total, taxes included</span>
                <span>{formatRupees(subtotal)}</span>
              </div>
              <Link to="/menu" className={`${buttonOutline} mt-6`}>
                Add more items
              </Link>
            </div>

            <div className="h-fit rounded-2xl bg-primary p-6 text-primary-foreground sm:p-8">
              <h2 className="display text-4xl">Pickup details</h2>
              <div className="mt-6 grid gap-5">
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
                <label className="block text-sm font-semibold">
                  Pickup time
                  <select
                    value={pickupTime}
                    onChange={(e) => setPickupTime(e.target.value)}
                    className={fieldClass}
                  >
                    {PICKUP_TIMES.map((time) => (
                      <option key={time} value={time}>
                        {time}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm font-semibold">
                  Note <span className="font-normal text-primary-muted">(optional)</span>
                  <input
                    maxLength={300}
                    placeholder="Less spicy, extra basil..."
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className={fieldClass}
                  />
                </label>
              </div>

              <fieldset className="mt-7">
                <legend className="text-sm font-semibold">Payment</legend>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {(
                    [
                      { id: "counter", label: "Pay at counter" },
                      { id: "upi", label: "UPI now" },
                    ] as const
                  ).map((option) => (
                    <label
                      key={option.id}
                      className={cn(
                        "cursor-pointer rounded-xl border-2 px-4 py-3 text-center font-semibold transition-colors duration-150",
                        payment === option.id
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-primary-foreground/30 hover:border-primary-foreground/60",
                      )}
                    >
                      <input
                        type="radio"
                        name="payment"
                        value={option.id}
                        checked={payment === option.id}
                        onChange={() => setPayment(option.id)}
                        className="sr-only"
                      />
                      {option.label}
                    </label>
                  ))}
                </div>
                {payment === "upi" && (
                  <div className="mt-4 rounded-xl bg-background p-4 text-foreground">
                    <p className="text-sm font-semibold">Simulated UPI payment</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      In a live site this opens your UPI app for {formatRupees(subtotal)} to
                      pestoandpine@okdemo. Here it is marked paid in the demo, and no money moves.
                    </p>
                  </div>
                )}
              </fieldset>

              {error && (
                <p
                  role="alert"
                  className="mt-5 rounded-xl bg-background px-4 py-3 font-medium text-destructive"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className={`${buttonAccent} mt-7 w-full py-4 text-base`}
              >
                {submitting
                  ? "Placing your order..."
                  : payment === "upi"
                    ? `Pay ${formatRupees(subtotal)} and order`
                    : `Place order · ${formatRupees(subtotal)}`}
              </button>
              <p className="mt-4 text-center text-sm text-primary-muted">
                Simulated checkout for a Virek Studio sample. No real order or payment happens.
              </p>
            </div>
          </form>
        )}
      </section>
    </SiteShell>
  );
}

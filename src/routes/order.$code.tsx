import { Link, createFileRoute, useRouter } from "@tanstack/react-router";
import { Check, RefreshCw } from "lucide-react";

import { buttonAccent, buttonOutline } from "@/components/site/Brand";
import { PageHeader, SiteShell } from "@/components/site/SiteShell";
import { getOrderByCode } from "@/lib/api.functions";
import { formatRupees } from "@/lib/cart-math";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/order/$code")({
  loader: async ({ params }) => ({ order: await getOrderByCode({ data: { code: params.code } }) }),
  head: () => ({
    meta: [{ title: "Track your order | Pesto & Pine" }, { name: "robots", content: "noindex" }],
  }),
  component: TrackOrderPage,
});

const STEPS = [
  { id: "new", label: "Order received", detail: "The counter has your order." },
  { id: "preparing", label: "Preparing", detail: "The kitchen is on it." },
  { id: "ready", label: "Ready for pickup", detail: "Come to the counter and give your code." },
  { id: "done", label: "Picked up", detail: "Enjoy. See you again soon." },
] as const;

function TrackOrderPage() {
  const { order } = Route.useLoaderData();
  const router = useRouter();

  if (!order) {
    return (
      <SiteShell>
        <PageHeader
          title="Order not found"
          intro="That order code does not match anything in the demo. Check the code and try again."
        />
        <section className="mx-auto max-w-[1400px] px-5 pt-10 pb-24 sm:px-8">
          <Link to="/menu" className={buttonAccent}>
            Back to the menu
          </Link>
        </section>
      </SiteShell>
    );
  }

  const currentStep = STEPS.findIndex((step) => step.id === order.status);
  const cancelled = order.status === "cancelled";

  return (
    <SiteShell>
      <PageHeader
        title="Track your order"
        intro={`Order ${order.code} for ${order.customerName}. Pickup: ${order.pickupTime.toLowerCase()}.`}
      />
      <section className="mx-auto grid max-w-[1400px] gap-8 px-5 pt-10 pb-24 sm:px-8 sm:pb-32 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="rounded-2xl bg-secondary p-6 sm:p-10">
          {cancelled ? (
            <div>
              <h2 className="display text-4xl">This order was cancelled</h2>
              <p className="mt-3 text-muted-foreground">
                If that was a mistake, place a fresh order and we will get cooking.
              </p>
              <Link to="/menu" className={`${buttonAccent} mt-6`}>
                Order again
              </Link>
            </div>
          ) : (
            <ol className="grid gap-0">
              {STEPS.map((step, index) => {
                const done = index < currentStep;
                const current = index === currentStep;
                return (
                  <li key={step.id} className="relative flex gap-5 pb-10 last:pb-0">
                    {index < STEPS.length - 1 && (
                      <span
                        aria-hidden="true"
                        className={cn(
                          "absolute top-12 left-6 h-[calc(100%-3rem)] w-0.5 -translate-x-1/2",
                          done ? "bg-primary" : "bg-foreground/15",
                        )}
                      />
                    )}
                    <span
                      className={cn(
                        "z-10 flex size-12 shrink-0 items-center justify-center rounded-full font-bold",
                        done || current
                          ? "bg-primary text-primary-foreground"
                          : "bg-background text-muted-foreground",
                        current && "bg-accent text-accent-foreground",
                      )}
                    >
                      {done ? <Check className="size-5" /> : index + 1}
                    </span>
                    <div className="pt-2">
                      <h2
                        className={cn(
                          "display text-3xl",
                          !done && !current && "text-muted-foreground",
                        )}
                      >
                        {step.label}
                      </h2>
                      <p className="mt-1 text-muted-foreground">{step.detail}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
          <button
            type="button"
            onClick={() => router.invalidate()}
            className={`${buttonOutline} mt-4`}
          >
            <RefreshCw className="size-4" />
            Refresh status
          </button>
          <p className="mt-4 text-sm text-muted-foreground">
            Demo tip: sign in to the demo admin and move this order along the pipeline, then refresh
            here to watch it change.
          </p>
        </div>

        <aside className="h-fit rounded-2xl bg-primary p-6 text-primary-foreground sm:p-8">
          <h2 className="display text-4xl">Your items</h2>
          <ul className="mt-6 divide-y divide-primary-foreground/15">
            {order.items.map((item) => (
              <li key={item.name} className="flex justify-between gap-4 py-3">
                <span>
                  {item.quantity} × {item.name}
                </span>
                <span className="font-semibold tabular-nums">
                  {formatRupees(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex justify-between border-t border-primary-foreground/20 pt-5 text-lg font-bold">
            <span>Total</span>
            <span>{formatRupees(order.total)}</span>
          </div>
          <p className="mt-4 text-sm text-primary-muted">
            {order.paymentMethod === "upi"
              ? "Paid by UPI (simulated in this sample)."
              : "Pay at the counter when you pick up."}
          </p>
          {order.note && <p className="mt-2 text-sm text-primary-muted">Note: {order.note}</p>}
        </aside>
      </section>
    </SiteShell>
  );
}

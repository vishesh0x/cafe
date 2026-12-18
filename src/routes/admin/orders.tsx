import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";

import { AdminHeader, StatusPill } from "@/components/admin/AdminShell";
import { getAdminOrders, updateOrderStatus } from "@/lib/api.functions";
import { formatRupees } from "@/lib/cart-math";
import { ORDER_STATUSES } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/orders")({
  loader: async () => ({ orders: await getAdminOrders() }),
  component: AdminOrdersPage,
});

const NEXT: Record<string, { status: (typeof ORDER_STATUSES)[number]; label: string } | undefined> =
  {
    new: { status: "preparing", label: "Start preparing" },
    preparing: { status: "ready", label: "Mark ready" },
    ready: { status: "done", label: "Mark picked up" },
  };

function AdminOrdersPage() {
  const { orders } = Route.useLoaderData();
  const router = useRouter();
  const [filter, setFilter] = useState<string>("all");
  const [busyId, setBusyId] = useState<number | null>(null);
  const visible = orders.filter((order) => filter === "all" || order.status === filter);

  async function setStatus(id: number, status: (typeof ORDER_STATUSES)[number]) {
    setBusyId(id);
    try {
      await updateOrderStatus({ data: { id, status } });
      await router.invalidate();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <AdminHeader
        title="Orders"
        intro="Pickup orders as they arrive. Move each one along the pipeline and the guest tracking page updates with it."
      />
      <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {["all", ...ORDER_STATUSES].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter(status)}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 text-sm font-semibold whitespace-nowrap capitalize transition-colors duration-150",
              filter === status
                ? "border-primary bg-primary text-primary-foreground"
                : "border-foreground/20 hover:border-foreground/60",
            )}
          >
            {status}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl bg-secondary p-8 text-center">
          <p className="display text-4xl">No orders here</p>
          <p className="mt-2 text-muted-foreground">New pickup orders will appear in this list.</p>
        </div>
      ) : (
        <ul className="grid gap-4 xl:grid-cols-2">
          {visible.map((order) => {
            const next = NEXT[order.status];
            return (
              <li key={order.id} className="rounded-2xl border border-foreground/10 p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="display text-3xl">{order.code}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {order.customerName} · {order.customerPhone}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Pickup: {order.pickupTime} ·{" "}
                      {order.paymentMethod === "upi" ? "UPI paid (simulated)" : "Pay at counter"}
                    </p>
                  </div>
                  <StatusPill status={order.status} />
                </div>
                <ul className="mt-5 divide-y divide-foreground/10">
                  {order.items.map((item) => (
                    <li key={item.name} className="flex justify-between gap-4 py-2.5">
                      <span>
                        {item.quantity} × {item.name}
                      </span>
                      <span className="font-semibold tabular-nums">
                        {formatRupees(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex items-center justify-between font-bold">
                  <span>Total</span>
                  <span>{formatRupees(order.total)}</span>
                </div>
                {order.note && (
                  <p className="mt-3 text-sm text-muted-foreground">Note: {order.note}</p>
                )}
                <div className="mt-6 flex flex-wrap gap-2">
                  {next && (
                    <button
                      type="button"
                      disabled={busyId === order.id}
                      onClick={() => setStatus(order.id, next.status)}
                      className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground transition-transform duration-150 active:scale-[0.97] disabled:opacity-50"
                    >
                      {next.label}
                    </button>
                  )}
                  {order.status !== "cancelled" && order.status !== "done" && (
                    <button
                      type="button"
                      disabled={busyId === order.id}
                      onClick={() => setStatus(order.id, "cancelled")}
                      className="rounded-full border border-foreground/20 px-5 py-2.5 text-sm font-semibold text-muted-foreground transition-colors duration-150 hover:border-destructive hover:text-destructive disabled:opacity-50"
                    >
                      Cancel order
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";

import { AdminHeader, StatusPill } from "@/components/admin/AdminShell";
import { getAdminBookings, updateBookingStatus } from "@/lib/api.functions";
import { formatTimeLabel, seatingLabel } from "@/lib/booking";
import { BOOKING_STATUSES } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/bookings")({
  loader: async () => ({ bookings: await getAdminBookings() }),
  component: AdminBookingsPage,
});

function AdminBookingsPage() {
  const { bookings } = Route.useLoaderData();
  const router = useRouter();
  const [filter, setFilter] = useState<string>("all");
  const [busyId, setBusyId] = useState<number | null>(null);
  const visible = bookings.filter((booking) => filter === "all" || booking.status === filter);

  async function setStatus(id: number, status: (typeof BOOKING_STATUSES)[number]) {
    setBusyId(id);
    try {
      await updateBookingStatus({ data: { id, status } });
      await router.invalidate();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <AdminHeader
        title="Bookings"
        intro="Table requests from the website. Confirm the ones you can seat, and keep the list honest with cancellations and no-shows."
      />
      <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {["all", ...BOOKING_STATUSES].map((status) => (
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
            {status.replace("_", " ")}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl bg-secondary p-8 text-center">
          <p className="display text-4xl">No bookings here</p>
          <p className="mt-2 text-muted-foreground">New table requests will appear in this list.</p>
        </div>
      ) : (
        <ul className="grid gap-4 xl:grid-cols-2">
          {visible.map((booking) => (
            <li key={booking.id} className="rounded-2xl border border-foreground/10 p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="display text-3xl">
                    {booking.name} · {booking.guests}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {booking.code} · {booking.phone}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {booking.date} at {formatTimeLabel(booking.time)} ·{" "}
                    {seatingLabel(booking.seating)}
                  </p>
                </div>
                <StatusPill status={booking.status} />
              </div>
              {booking.note && (
                <p className="mt-4 text-sm text-muted-foreground">Note: {booking.note}</p>
              )}
              <div className="mt-6 flex flex-wrap gap-2">
                {booking.status === "pending" && (
                  <button
                    type="button"
                    disabled={busyId === booking.id}
                    onClick={() => setStatus(booking.id, "confirmed")}
                    className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground transition-transform duration-150 active:scale-[0.97] disabled:opacity-50"
                  >
                    Confirm table
                  </button>
                )}
                {booking.status === "confirmed" && (
                  <button
                    type="button"
                    disabled={busyId === booking.id}
                    onClick={() => setStatus(booking.id, "no_show")}
                    className="rounded-full border border-foreground/20 px-5 py-2.5 text-sm font-semibold transition-colors duration-150 hover:border-foreground disabled:opacity-50"
                  >
                    Mark no-show
                  </button>
                )}
                {booking.status !== "cancelled" && (
                  <button
                    type="button"
                    disabled={busyId === booking.id}
                    onClick={() => setStatus(booking.id, "cancelled")}
                    className="rounded-full border border-foreground/20 px-5 py-2.5 text-sm font-semibold text-muted-foreground transition-colors duration-150 hover:border-destructive hover:text-destructive disabled:opacity-50"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

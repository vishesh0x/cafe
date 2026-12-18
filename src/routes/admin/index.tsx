import { Link, createFileRoute } from "@tanstack/react-router";

import { AdminHeader, StatusPill } from "@/components/admin/AdminShell";
import { getDashboard } from "@/lib/api.functions";
import { formatTimeLabel, seatingLabel } from "@/lib/booking";
import { formatRupees } from "@/lib/cart-math";

export const Route = createFileRoute("/admin/")({
  loader: async () => ({ dashboard: await getDashboard() }),
  component: DashboardPage,
});

function StatCard({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="rounded-2xl bg-secondary p-6">
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <p className="display mt-2 text-5xl">{value}</p>
      <p className="mt-2 text-sm text-muted-foreground">{detail}</p>
    </div>
  );
}

function DashboardPage() {
  const { dashboard } = Route.useLoaderData();
  const prettyToday = new Date(`${dashboard.today}T00:00:00`).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <div>
      <AdminHeader
        title="Today at the cafe"
        intro={`${prettyToday}. Orders, bookings and revenue from the demo database, updated as guests use the site.`}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Orders today"
          value={String(dashboard.ordersToday)}
          detail={`${dashboard.newOrders} waiting to be accepted`}
        />
        <StatCard
          label="Revenue today"
          value={formatRupees(dashboard.revenueToday)}
          detail="Pickup orders, taxes included"
        />
        <StatCard
          label="Bookings today"
          value={String(dashboard.bookingsToday)}
          detail={`${dashboard.pendingBookings} still to confirm`}
        />
        <StatCard
          label="Most ordered"
          value={dashboard.popularItems[0]?.name ?? "Nothing yet"}
          detail={
            dashboard.popularItems[0]
              ? `${dashboard.popularItems[0].quantity} sold in the demo so far`
              : "Place a demo order to see this fill up"
          }
        />
      </div>

      <div className="mt-8 grid gap-5 xl:grid-cols-2">
        <section className="rounded-2xl border border-foreground/10 p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <h2 className="display text-4xl">Recent orders</h2>
            <Link
              to="/admin/orders"
              className="font-semibold underline decoration-accent decoration-2 underline-offset-4"
            >
              All orders
            </Link>
          </div>
          {dashboard.recentOrders.length === 0 ? (
            <p className="mt-6 text-muted-foreground">No orders yet today.</p>
          ) : (
            <ul className="mt-6 divide-y divide-foreground/10">
              {dashboard.recentOrders.map((order) => (
                <li key={order.id} className="flex items-center justify-between gap-4 py-4">
                  <div className="min-w-0">
                    <p className="font-semibold">
                      {order.code} · {order.customerName}
                    </p>
                    <p className="truncate text-sm text-muted-foreground">
                      {order.items.map((item) => `${item.quantity} × ${item.name}`).join(", ")}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-bold">{formatRupees(order.total)}</p>
                    <StatusPill status={order.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
          {dashboard.popularItems.length > 0 && (
            <div className="mt-6 border-t border-foreground/10 pt-6">
              <h3 className="font-semibold">Popular in the demo</h3>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                {dashboard.popularItems.map((item) => (
                  <li key={item.name} className="flex justify-between gap-4">
                    <span>{item.name}</span>
                    <span className="font-semibold text-foreground">{item.quantity} sold</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section className="rounded-2xl bg-primary p-6 text-primary-foreground sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <h2 className="display text-4xl">Upcoming bookings</h2>
            <Link
              to="/admin/bookings"
              className="font-semibold underline decoration-accent decoration-2 underline-offset-4"
            >
              All bookings
            </Link>
          </div>
          {dashboard.upcomingBookings.length === 0 ? (
            <p className="mt-6 text-primary-muted">No upcoming bookings.</p>
          ) : (
            <ul className="mt-6 divide-y divide-primary-foreground/15">
              {dashboard.upcomingBookings.map((booking) => (
                <li key={booking.id} className="flex items-center justify-between gap-4 py-4">
                  <div>
                    <p className="font-semibold">
                      {booking.name} · {booking.guests} guests
                    </p>
                    <p className="text-sm text-primary-muted">
                      {booking.date} at {formatTimeLabel(booking.time)} ·{" "}
                      {seatingLabel(booking.seating)}
                    </p>
                  </div>
                  <StatusPill status={booking.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

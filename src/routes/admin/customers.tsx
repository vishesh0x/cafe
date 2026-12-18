import { createFileRoute } from "@tanstack/react-router";

import { AdminHeader } from "@/components/admin/AdminShell";
import { getAdminCustomers } from "@/lib/api.functions";
import { formatRupees } from "@/lib/cart-math";

export const Route = createFileRoute("/admin/customers")({
  loader: async () => ({ customers: await getAdminCustomers() }),
  component: AdminCustomersPage,
});

function AdminCustomersPage() {
  const { customers } = Route.useLoaderData();
  return (
    <div>
      <AdminHeader
        title="Customers"
        intro="Everyone who ordered or booked, gathered from the demo orders and bookings. In a live cafe this becomes the list you message about new menus and slow Tuesdays."
      />
      {customers.length === 0 ? (
        <div className="rounded-2xl bg-secondary p-8 text-center">
          <p className="display text-4xl">No customers yet</p>
          <p className="mt-2 text-muted-foreground">Orders and bookings will build this list.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-foreground/10">
          <table className="w-full min-w-[42rem] text-left">
            <thead>
              <tr className="border-b border-foreground/10 bg-secondary text-sm text-muted-foreground">
                <th className="px-5 py-4 font-semibold">Customer</th>
                <th className="px-5 py-4 font-semibold">Phone</th>
                <th className="px-5 py-4 font-semibold">Orders</th>
                <th className="px-5 py-4 font-semibold">Bookings</th>
                <th className="px-5 py-4 font-semibold">Spent</th>
                <th className="px-5 py-4 font-semibold">Last seen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-foreground/10">
              {customers.map((customer) => (
                <tr key={customer.phone}>
                  <td className="px-5 py-4 font-semibold">{customer.name}</td>
                  <td className="px-5 py-4 tabular-nums">{customer.phone}</td>
                  <td className="px-5 py-4 tabular-nums">{customer.orders}</td>
                  <td className="px-5 py-4 tabular-nums">{customer.bookings}</td>
                  <td className="px-5 py-4 font-semibold tabular-nums">
                    {formatRupees(customer.spent)}
                  </td>
                  <td className="px-5 py-4 text-muted-foreground">
                    {new Date(customer.lastSeen).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

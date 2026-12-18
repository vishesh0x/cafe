import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";

import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminSession } from "@/lib/api.functions";

export const Route = createFileRoute("/admin")({
  loader: async () => {
    const session = await getAdminSession();
    if (!session) throw redirect({ to: "/admin/login" });
    return { user: session.user };
  },
  head: () => ({
    meta: [{ title: "Demo admin | Pesto & Pine" }, { name: "robots", content: "noindex" }],
  }),
  component: AdminLayout,
});

function AdminLayout() {
  const { user } = Route.useLoaderData();
  return (
    <AdminShell user={user}>
      <Outlet />
    </AdminShell>
  );
}

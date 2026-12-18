import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Settings,
  ShoppingBag,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import type { ReactNode } from "react";

import { LogoMark } from "@/components/site/Brand";
import { adminLogout } from "@/lib/api.functions";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard, exact: true },
  { label: "Orders", href: "/admin/orders", icon: ShoppingBag, exact: false },
  { label: "Bookings", href: "/admin/bookings", icon: CalendarDays, exact: false },
  { label: "Menu", href: "/admin/menu", icon: UtensilsCrossed, exact: false },
  { label: "Customers", href: "/admin/customers", icon: Users, exact: false },
  { label: "Settings", href: "/admin/settings", icon: Settings, exact: false },
] as const;

export function AdminShell({ user, children }: { user: string; children: ReactNode }) {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  async function logout() {
    await adminLogout();
    await navigate({ to: "/admin/login" });
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-primary px-5 py-2 text-center text-xs font-medium text-primary-foreground sm:text-sm">
        <span className="text-accent">Demo admin.</span>{" "}
        <span className="text-primary-muted">
          Everything here is simulated and resets nightly. Signed in as {user}.
        </span>
      </div>
      <div className="mx-auto grid max-w-[1400px] lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="border-b border-foreground/10 px-5 py-5 sm:px-8 lg:min-h-[calc(100vh-2.5rem)] lg:border-r lg:border-b-0 lg:px-6 lg:py-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5"
            aria-label="Back to the cafe site"
          >
            <LogoMark className="size-10" />
            <span>
              <span className="display block text-xl leading-none">Pesto &amp; Pine</span>
              <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                Owner admin
              </span>
            </span>
          </Link>
          <nav
            aria-label="Admin"
            className="mt-6 flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible"
          >
            {NAV.map((item) => {
              const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-2.5 rounded-full px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors duration-150",
                    active ? "bg-primary text-primary-foreground" : "hover:bg-secondary",
                  )}
                >
                  <Icon className="size-4" />
                  {item.label}
                </Link>
              );
            })}
            <button
              type="button"
              onClick={logout}
              className="inline-flex shrink-0 items-center gap-2.5 rounded-full px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-muted-foreground transition-colors duration-150 hover:bg-secondary hover:text-foreground"
            >
              <LogOut className="size-4" />
              Sign out
            </button>
          </nav>
        </aside>
        <main className="min-w-0 px-5 py-8 sm:px-8 lg:py-10">{children}</main>
      </div>
    </div>
  );
}

export function AdminHeader({ title, intro }: { title: string; intro?: string }) {
  return (
    <div className="mb-8">
      <h1 className="display text-[clamp(2.75rem,6vw,5rem)]">{title}</h1>
      {intro && <p className="mt-3 max-w-2xl text-muted-foreground">{intro}</p>}
    </div>
  );
}

export function StatusPill({ status }: { status: string }) {
  const styles: Record<string, string> = {
    new: "bg-accent text-accent-foreground",
    pending: "bg-accent text-accent-foreground",
    preparing: "bg-primary text-primary-foreground",
    confirmed: "bg-primary text-primary-foreground",
    ready: "bg-success text-white",
    done: "bg-secondary text-muted-foreground",
    cancelled: "bg-destructive/15 text-destructive",
    no_show: "bg-destructive/15 text-destructive",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-bold tracking-wide uppercase",
        styles[status] ?? "bg-secondary text-muted-foreground",
      )}
    >
      {status.replace("_", " ")}
    </span>
  );
}

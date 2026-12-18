import { Link } from "@tanstack/react-router";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";

import { cafe, navLinks } from "@/content/cafe";
import { useCart } from "@/lib/cart";
import type { PublicSettings } from "@/lib/types";

import { buttonAccent, Wordmark } from "./Brand";
import { OpenStatus } from "./OpenStatus";

export function SiteNav({ settings }: { settings: PublicSettings }) {
  const [open, setOpen] = useState(false);
  const { count } = useCart();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-foreground/10 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-4 px-5 sm:px-8">
        <Link to="/" onClick={() => setOpen(false)} aria-label={`${cafe.name}, home`}>
          <Wordmark />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              to={l.href}
              className="text-sm font-medium underline decoration-transparent decoration-2 underline-offset-8 transition-colors duration-150 hover:decoration-accent"
              activeProps={{ className: "decoration-accent" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-3 sm:gap-5">
          <OpenStatus
            className="hidden lg:inline-flex"
            hoursLabel={settings.hoursLabel}
            cafeOpen={settings.cafeOpen}
          />
          <Link
            to="/order"
            aria-label={count > 0 ? `Your order, ${count} items` : "Your order"}
            className="relative inline-flex size-11 items-center justify-center rounded-full border border-foreground/20 transition-transform duration-150 active:scale-[0.97]"
          >
            <ShoppingBag className="size-5" />
            {count > 0 && (
              <span className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-accent-foreground">
                {count}
              </span>
            )}
          </Link>
          <Link to="/book" className={`${buttonAccent} px-5 py-2.5 max-sm:hidden`}>
            Book a table
          </Link>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
            className="-mr-2 inline-flex size-11 items-center justify-center rounded-full transition-transform duration-150 active:scale-[0.97] md:hidden"
          >
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="absolute inset-x-0 top-full flex h-[calc(100dvh-4rem)] flex-col justify-between overflow-y-auto bg-primary px-5 pt-8 pb-8 text-primary-foreground md:hidden"
        >
          <ul>
            {[...navLinks, { label: "Order pickup", href: "/order" }].map((l, i) => (
              <li
                key={l.href}
                className="rise"
                style={{ "--rise-delay": `${i * 50}ms` } as CSSProperties}
              >
                <Link
                  to={l.href}
                  onClick={() => setOpen(false)}
                  className="display block py-2 text-6xl"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="rise grid gap-5" style={{ "--rise-delay": "220ms" } as CSSProperties}>
            <OpenStatus hoursLabel={settings.hoursLabel} cafeOpen={settings.cafeOpen} />
            <Link
              to="/book"
              onClick={() => setOpen(false)}
              className={`${buttonAccent} w-full py-4 text-base`}
            >
              Book a table
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}

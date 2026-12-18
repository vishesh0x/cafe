import { Link } from "@tanstack/react-router";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { useState } from "react";

import { categoryImages } from "@/content/cafe";
import { useCart } from "@/lib/cart";
import { formatRupees } from "@/lib/cart-math";
import type { MenuCategoryData } from "@/lib/types";
import { cn } from "@/lib/utils";

import { buttonAccent, buttonOutline } from "./Brand";
import { MenuItemRow } from "./MenuItemRow";
import { Reveal } from "./Reveal";

export function MenuSection({ categories }: { categories: MenuCategoryData[] }) {
  const [activeId, setActiveId] = useState(categories[0]?.id ?? "");
  const active = categories.find((c) => c.id === activeId) ?? categories[0];
  const { count, subtotal } = useCart();
  if (!active) return null;

  const groups: { title: string | null; items: typeof active.items }[] = [];
  for (const item of active.items) {
    const group = groups.find((g) => g.title === item.groupLabel);
    if (group) group.items.push(item);
    else groups.push({ title: item.groupLabel, items: [item] });
  }

  return (
    <section className="bg-secondary">
      <div className="mx-auto max-w-[1400px] px-5 py-24 sm:px-8 sm:py-32">
        <Reveal>
          <h2 className="display text-[clamp(3.5rem,11vw,9rem)]">The menu</h2>
          <p className="mt-4 text-muted-foreground">
            All prices are in rupees and include taxes. Add items and order pickup, or browse the
            full menu with search.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-8 lg:mt-16 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-20">
          <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            <div
              role="tablist"
              aria-label="Menu sections"
              className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-col lg:items-start lg:gap-0 lg:overflow-visible lg:p-0"
            >
              {categories.map((c) => {
                const selected = c.id === active.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="tab"
                    id={`tab-${c.id}`}
                    aria-selected={selected}
                    aria-controls="menu-panel"
                    onClick={() => setActiveId(c.id)}
                    className={cn(
                      "shrink-0 rounded-full border px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-[background-color,color,border-color,transform] duration-150 ease-out active:scale-[0.97]",
                      "lg:rounded-none lg:border-0 lg:bg-transparent lg:px-0 lg:py-1.5 lg:text-left lg:font-display lg:[font-stretch:80%] lg:text-[1.9rem] lg:leading-[1.05] lg:font-bold lg:tracking-tight lg:whitespace-normal",
                      selected
                        ? "border-primary bg-primary text-primary-foreground lg:text-foreground"
                        : "border-foreground/20 hover:border-foreground/60 lg:text-foreground/40 lg:hover:text-foreground/75",
                    )}
                  >
                    <span
                      className={cn(
                        selected &&
                          "lg:-mx-1.5 lg:rounded-md lg:bg-accent lg:box-decoration-clone lg:px-1.5",
                      )}
                    >
                      {c.label}
                    </span>
                  </button>
                );
              })}
            </div>
            <img
              key={active.imageKey}
              src={categoryImages[active.imageKey]}
              alt={active.imageAlt}
              loading="lazy"
              width={1100}
              height={1100}
              className="rise mt-6 aspect-16/9 w-full rounded-2xl object-cover lg:mt-10 lg:aspect-square"
            />
          </div>

          <div
            id="menu-panel"
            role="tabpanel"
            aria-labelledby={`tab-${active.id}`}
            className="min-w-0"
          >
            <div key={active.id} className="rise">
              {groups.map((group, gi) => (
                <div
                  key={group.title ?? gi}
                  className={cn(
                    gi > 0 && (group.title ? "mt-12 border-t border-foreground/15 pt-8" : "mt-7"),
                  )}
                >
                  {group.title && <h3 className="display text-3xl sm:text-4xl">{group.title}</h3>}
                  <ul className={cn("grid gap-x-14 gap-y-7 md:grid-cols-2", group.title && "mt-7")}>
                    {group.items.map((item) => (
                      <MenuItemRow key={item.id} item={item} />
                    ))}
                  </ul>
                </div>
              ))}
              <div className="mt-12 flex flex-wrap gap-3">
                <Link to="/menu" className={buttonOutline}>
                  Full menu with search
                  <ArrowRight className="size-4 transition-transform duration-150 ease-out group-hover:translate-x-0.5" />
                </Link>
                {count > 0 && (
                  <Link to="/order" className={buttonAccent}>
                    <ShoppingBag className="size-4" />
                    Order {count} {count === 1 ? "item" : "items"} · {formatRupees(subtotal)}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import { Link, createFileRoute } from "@tanstack/react-router";
import { Search, ShoppingBag } from "lucide-react";
import { useMemo, useState } from "react";

import { buttonAccent, fieldClass } from "@/components/site/Brand";
import { MenuItemRow } from "@/components/site/MenuItemRow";
import { PageHeader, SiteShell } from "@/components/site/SiteShell";
import { categoryImages } from "@/content/cafe";
import { getMenu } from "@/lib/api.functions";
import { useCart } from "@/lib/cart";
import { formatRupees } from "@/lib/cart-math";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/menu")({
  loader: async () => ({ categories: await getMenu() }),
  head: () => ({
    meta: [
      { title: "Menu | Pesto & Pine, Indore" },
      {
        name: "description",
        content:
          "Ramen, pesto pasta, pizzas, manual brews, matcha and coolers. Browse the full Pesto & Pine menu and order pickup.",
      },
    ],
  }),
  component: MenuPage,
});

function MenuPage() {
  const { categories } = Route.useLoaderData();
  const { count, subtotal } = useCart();
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [bestsellersOnly, setBestsellersOnly] = useState(false);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return categories
      .filter((category) => categoryId === "all" || category.id === categoryId)
      .map((category) => ({
        ...category,
        items: category.items.filter((item) => {
          if (bestsellersOnly && !item.isBestseller) return false;
          if (!needle) return true;
          return (
            item.name.toLowerCase().includes(needle) ||
            (item.description ?? "").toLowerCase().includes(needle) ||
            (item.groupLabel ?? "").toLowerCase().includes(needle)
          );
        }),
      }))
      .filter((category) => category.items.length > 0);
  }, [categories, query, categoryId, bestsellersOnly]);

  const totalItems = categories.reduce((sum, c) => sum + c.items.length, 0);

  return (
    <SiteShell>
      <PageHeader
        title="The menu"
        intro={`${totalItems} dishes and drinks, all prices in rupees including taxes. Add what you like and order pickup, or book a table and take your time.`}
      />
      <section className="mx-auto max-w-[1400px] px-5 pt-10 pb-28 sm:px-8">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <label className="relative block">
            <span className="sr-only">Search the menu</span>
            <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ramen, matcha, pesto..."
              className={`${fieldClass} mt-0 pl-12`}
            />
          </label>
          <label className="inline-flex cursor-pointer items-center gap-3 font-medium">
            <input
              type="checkbox"
              checked={bestsellersOnly}
              onChange={(e) => setBestsellersOnly(e.target.checked)}
              className="size-5 accent-[#173F2E]"
            />
            Bestsellers only
          </label>
        </div>

        <div
          className="mt-6 flex gap-2 overflow-x-auto pb-2"
          role="tablist"
          aria-label="Menu categories"
        >
          {[{ id: "all", label: "Everything" }, ...categories].map((category) => (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={categoryId === category.id}
              onClick={() => setCategoryId(category.id)}
              className={cn(
                "shrink-0 rounded-full border px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors duration-150",
                categoryId === category.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-foreground/20 hover:border-foreground/60",
              )}
            >
              {category.label}
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <div className="mt-16 rounded-2xl bg-secondary p-8 text-center sm:p-12">
            <p className="display text-4xl">Nothing matched that craving</p>
            <p className="mx-auto mt-3 max-w-md text-muted-foreground">
              Try a shorter search, or clear the filters to see the whole menu again.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategoryId("all");
                setBestsellersOnly(false);
              }}
              className={`${buttonAccent} mt-6`}
            >
              Clear filters
            </button>
          </div>
        ) : (
          visible.map((category) => (
            <section key={category.id} className="mt-16 first:mt-12">
              <div className="grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
                <h2 className="display text-[clamp(2.5rem,6vw,5rem)]">{category.label}</h2>
                <img
                  src={categoryImages[category.imageKey]}
                  alt={category.imageAlt}
                  loading="lazy"
                  width={704}
                  height={396}
                  className="aspect-16/9 w-full rounded-2xl object-cover"
                />
              </div>
              <ul className="mt-10 grid gap-x-14 gap-y-7 md:grid-cols-2 xl:grid-cols-3">
                {category.items.map((item) => (
                  <MenuItemRow key={item.id} item={item} />
                ))}
              </ul>
            </section>
          ))
        )}
      </section>

      {count > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 px-5 pb-5 sm:px-8">
          <Link
            to="/order"
            className="mx-auto flex max-w-xl items-center justify-between rounded-full bg-primary px-6 py-4 font-semibold text-primary-foreground shadow-xl transition-transform duration-150 active:scale-[0.98]"
          >
            <span className="inline-flex items-center gap-2">
              <ShoppingBag className="size-5" />
              {count} {count === 1 ? "item" : "items"}
            </span>
            <span>Order pickup · {formatRupees(subtotal)}</span>
          </Link>
        </div>
      )}
    </SiteShell>
  );
}

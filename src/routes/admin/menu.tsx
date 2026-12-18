import { createFileRoute, useRouter } from "@tanstack/react-router";
import { Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";

import { AdminHeader } from "@/components/admin/AdminShell";
import { buttonAccent, fieldClass } from "@/components/site/Brand";
import { addMenuItem, deleteMenuItem, getAdminMenu, updateMenuItem } from "@/lib/api.functions";
import type { MenuItemData } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/menu")({
  loader: async () => ({ categories: await getAdminMenu() }),
  component: AdminMenuPage,
});

function ItemRow({ item }: { item: MenuItemData }) {
  const router = useRouter();
  const [price, setPrice] = useState(String(item.price));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function run(action: () => Promise<unknown>, done: string) {
    setBusy(true);
    setMessage(null);
    try {
      await action();
      await router.invalidate();
      setMessage(done);
    } catch {
      setMessage("Could not save. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="rounded-2xl border border-foreground/10 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold">
            {item.name}
            {item.isBestseller && (
              <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-[11px] font-bold text-accent-foreground uppercase">
                Bestseller
              </span>
            )}
            {item.isSoldOut && (
              <span className="ml-2 rounded-full bg-destructive/15 px-2 py-0.5 text-[11px] font-bold text-destructive uppercase">
                Sold out
              </span>
            )}
          </p>
          {item.description && (
            <p className="mt-1 max-w-xl text-sm text-muted-foreground">{item.description}</p>
          )}
          {item.groupLabel && (
            <p className="mt-1 text-xs text-muted-foreground">{item.groupLabel}</p>
          )}
        </div>
        <button
          type="button"
          aria-label={`Delete ${item.name}`}
          disabled={busy}
          onClick={() => {
            if (window.confirm(`Delete ${item.name} from the menu?`)) {
              void run(() => deleteMenuItem({ data: { id: item.id } }), "Deleted.");
            }
          }}
          className="inline-flex size-9 items-center justify-center rounded-full text-muted-foreground hover:text-destructive disabled:opacity-50"
        >
          <Trash2 className="size-4" />
        </button>
      </div>
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <label className="block text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Price (₹)
          <input
            type="number"
            min={0}
            max={100000}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className={`${fieldClass} mt-1 w-28 px-3 py-2`}
          />
        </label>
        <button
          type="button"
          disabled={busy || Number(price) === item.price}
          onClick={() =>
            run(
              () => updateMenuItem({ data: { id: item.id, price: Number(price) } }),
              "Price saved.",
            )
          }
          className="rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-transform duration-150 active:scale-[0.97] disabled:opacity-40"
        >
          Save price
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            run(
              () => updateMenuItem({ data: { id: item.id, isSoldOut: !item.isSoldOut } }),
              item.isSoldOut ? "Back on the menu." : "Marked sold out.",
            )
          }
          className={cn(
            "rounded-full border px-4 py-2.5 text-sm font-semibold transition-colors duration-150 disabled:opacity-50",
            item.isSoldOut
              ? "border-primary bg-primary text-primary-foreground"
              : "border-foreground/20 hover:border-foreground",
          )}
        >
          {item.isSoldOut ? "Mark available" : "Mark sold out"}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            run(
              () => updateMenuItem({ data: { id: item.id, isBestseller: !item.isBestseller } }),
              "Bestseller updated.",
            )
          }
          className="rounded-full border border-foreground/20 px-4 py-2.5 text-sm font-semibold transition-colors duration-150 hover:border-foreground disabled:opacity-50"
        >
          {item.isBestseller ? "Remove bestseller" : "Make bestseller"}
        </button>
        {message && <span className="text-sm font-medium text-muted-foreground">{message}</span>}
      </div>
    </li>
  );
}

function AdminMenuPage() {
  const { categories } = Route.useLoaderData();
  const router = useRouter();
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [groupLabel, setGroupLabel] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const active = categories.find((c) => c.id === categoryId) ?? categories[0];

  async function onAdd(event: FormEvent) {
    event.preventDefault();
    if (!active) return;
    setAdding(true);
    setError(null);
    try {
      await addMenuItem({
        data: {
          categoryId: active.id,
          name,
          description,
          price: Number(price),
          groupLabel,
        },
      });
      setName("");
      setDescription("");
      setPrice("");
      setGroupLabel("");
      await router.invalidate();
    } catch {
      setError("Could not add that item. Check the name and price.");
    } finally {
      setAdding(false);
    }
  }

  return (
    <div>
      <AdminHeader
        title="Menu"
        intro="Prices, sold-out toggles and bestsellers update the public menu immediately. The demo reset restores the original menu every night."
      />
      <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            onClick={() => setCategoryId(category.id)}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors duration-150",
              active?.id === category.id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-foreground/20 hover:border-foreground/60",
            )}
          >
            {category.label} ({category.items.length})
          </button>
        ))}
      </div>

      {active && (
        <>
          <ul className="grid gap-4 xl:grid-cols-2">
            {active.items.map((item) => (
              <ItemRow
                key={`${item.id}-${item.price}-${item.isSoldOut}-${item.isBestseller}`}
                item={item}
              />
            ))}
          </ul>

          <form
            onSubmit={onAdd}
            className="mt-10 rounded-2xl bg-accent p-6 text-accent-foreground sm:p-8"
          >
            <h2 className="display text-4xl">Add to {active.label}</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <label className="block text-sm font-semibold">
                Dish name
                <input
                  required
                  maxLength={120}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={fieldClass}
                />
              </label>
              <label className="block text-sm font-semibold">
                Price (₹)
                <input
                  required
                  type="number"
                  min={0}
                  max={100000}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className={fieldClass}
                />
              </label>
              <label className="block text-sm font-semibold sm:col-span-2">
                Description <span className="font-normal opacity-70">(optional)</span>
                <input
                  maxLength={300}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={fieldClass}
                />
              </label>
              <label className="block text-sm font-semibold sm:col-span-2">
                Group label{" "}
                <span className="font-normal opacity-70">(optional, for example Desserts)</span>
                <input
                  maxLength={80}
                  value={groupLabel}
                  onChange={(e) => setGroupLabel(e.target.value)}
                  className={fieldClass}
                />
              </label>
            </div>
            {error && (
              <p
                role="alert"
                className="mt-5 rounded-xl bg-background px-4 py-3 font-medium text-destructive"
              >
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={adding}
              className="mt-6 inline-flex items-center justify-center rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground transition-transform duration-150 active:scale-[0.97] disabled:opacity-50"
            >
              {adding ? "Adding..." : "Add item"}
            </button>
          </form>
        </>
      )}
    </div>
  );
}

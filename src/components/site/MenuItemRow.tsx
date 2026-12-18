import { Check, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useCart } from "@/lib/cart";
import { formatRupees } from "@/lib/cart-math";
import type { MenuItemData } from "@/lib/types";
import { cn } from "@/lib/utils";

export function AddToCartButton({
  item,
  compact = false,
}: {
  item: MenuItemData;
  compact?: boolean;
}) {
  const { add, lines } = useCart();
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inCart = lines.find((line) => line.itemId === item.id)?.quantity ?? 0;

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  if (item.isSoldOut) {
    return (
      <span className="inline-flex shrink-0 items-center rounded-full border border-foreground/20 px-3.5 py-2 text-xs font-semibold text-muted-foreground">
        Sold out
      </span>
    );
  }

  return (
    <button
      type="button"
      aria-label={`Add ${item.name} to your order`}
      onClick={() => {
        add({ itemId: item.id, name: item.name, price: item.price });
        setAdded(true);
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => setAdded(false), 1200);
      }}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full font-semibold transition-[transform,background-color,color] duration-150 ease-out active:scale-[0.95]",
        compact ? "px-3.5 py-2 text-xs" : "px-4 py-2.5 text-sm",
        added
          ? "bg-primary text-primary-foreground"
          : "bg-accent text-accent-foreground hover:bg-accent/85",
      )}
    >
      {added ? <Check className="size-4" /> : <Plus className="size-4" />}
      {added ? "Added" : inCart > 0 ? `Add (${inCart})` : "Add"}
    </button>
  );
}

export function MenuItemRow({ item }: { item: MenuItemData }) {
  return (
    <li className={cn(item.isSoldOut && "opacity-55")}>
      <div className="flex items-baseline gap-3">
        <p className="min-w-0 text-lg leading-snug font-semibold">{item.name}</p>
        <span
          aria-hidden="true"
          className="min-w-4 flex-1 -translate-y-1 border-b border-dotted border-foreground/35"
        />
        <p className="text-lg font-semibold tabular-nums">{formatRupees(item.price)}</p>
      </div>
      <div className="mt-2 flex items-start justify-between gap-4">
        <div className="min-w-0">
          {item.isBestseller && (
            <p className="mb-1.5 inline-block rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">
              Bestseller
            </p>
          )}
          {item.description && (
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              {item.description}
            </p>
          )}
        </div>
        <AddToCartButton item={item} compact />
      </div>
    </li>
  );
}

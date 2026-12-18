export type CartLine = {
  itemId: number;
  name: string;
  price: number;
  quantity: number;
};

export const MAX_QUANTITY_PER_ITEM = 20;

export function clampQuantity(quantity: number): number {
  if (!Number.isFinite(quantity)) return 1;
  return Math.min(MAX_QUANTITY_PER_ITEM, Math.max(1, Math.floor(quantity)));
}

export function addLine(lines: CartLine[], line: Omit<CartLine, "quantity">): CartLine[] {
  const existing = lines.find((l) => l.itemId === line.itemId);
  if (!existing) return [...lines, { ...line, quantity: 1 }];
  return lines.map((l) =>
    l.itemId === line.itemId ? { ...l, quantity: clampQuantity(l.quantity + 1) } : l,
  );
}

export function setLineQuantity(lines: CartLine[], itemId: number, quantity: number): CartLine[] {
  if (quantity <= 0) return lines.filter((l) => l.itemId !== itemId);
  return lines.map((l) => (l.itemId === itemId ? { ...l, quantity: clampQuantity(quantity) } : l));
}

export function cartCount(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.quantity, 0);
}

/** Subtotal in rupees. Menu prices include taxes, so total equals subtotal. */
export function cartSubtotal(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
}

export function formatRupees(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

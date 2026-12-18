import { describe, expect, it } from "vitest";

import { addLine, cartCount, cartSubtotal, setLineQuantity } from "@/lib/cart-math";

describe("cart math", () => {
  it("adds new lines and increments existing ones", () => {
    let lines = addLine([], { itemId: 1, name: "Pesto", price: 340 });
    lines = addLine(lines, { itemId: 1, name: "Pesto", price: 340 });
    lines = addLine(lines, { itemId: 2, name: "Iced Latte", price: 160 });
    expect(cartCount(lines)).toBe(3);
    expect(cartSubtotal(lines)).toBe(840);
  });

  it("removes a line at zero and clamps large quantities", () => {
    let lines = addLine([], { itemId: 1, name: "Pesto", price: 340 });
    lines = setLineQuantity(lines, 1, 99);
    expect(lines[0]?.quantity).toBe(20);
    lines = setLineQuantity(lines, 1, 0);
    expect(lines).toEqual([]);
  });
});

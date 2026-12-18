import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { addLine, cartCount, cartSubtotal, setLineQuantity, type CartLine } from "./cart-math";

type CartContextValue = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  add: (line: Omit<CartLine, "quantity">) => void;
  setQuantity: (itemId: number, quantity: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "pesto-and-pine-cart-v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartLine[];
        if (Array.isArray(parsed)) {
          setLines(
            parsed.filter(
              (line) =>
                typeof line.itemId === "number" &&
                typeof line.name === "string" &&
                typeof line.price === "number" &&
                typeof line.quantity === "number",
            ),
          );
        }
      }
    } catch {
      // A broken stored cart should never block the page.
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Storage can be unavailable in private browsing. Cart still works in memory.
    }
  }, [lines, loaded]);

  const add = useCallback((line: Omit<CartLine, "quantity">) => {
    setLines((current) => addLine(current, line));
  }, []);
  const setQuantity = useCallback((itemId: number, quantity: number) => {
    setLines((current) => setLineQuantity(current, itemId, quantity));
  }, []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      count: cartCount(lines),
      subtotal: cartSubtotal(lines),
      add,
      setQuantity,
      clear,
    }),
    [lines, add, setQuantity, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}

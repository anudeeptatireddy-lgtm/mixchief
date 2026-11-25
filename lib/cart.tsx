"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type CartLine = { handle: string; name: string; price: number; image: string; pos: string; protein: number; qty: number };
type Ctx = {
  lines: CartLine[]; open: boolean; setOpen: (o: boolean) => void;
  add: (l: Omit<CartLine, "qty">, open?: boolean) => void; setQty: (handle: string, qty: number) => void;
  count: number; total: number; protein: number;
};
const CartCtx = createContext<Ctx | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try { const s = localStorage.getItem("mixchief-cart"); if (s) setLines(JSON.parse(s)); } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem("mixchief-cart", JSON.stringify(lines)); } catch {}
  }, [lines, ready]);

  const add: Ctx["add"] = (l, open = true) => {
    setLines((cur) => cur.some((x) => x.handle === l.handle)
      ? cur.map((x) => (x.handle === l.handle ? { ...x, qty: x.qty + 1 } : x))
      : [...cur, { ...l, qty: 1 }]);
    if (open) setOpen(true);
  };
  const setQty: Ctx["setQty"] = (handle, qty) =>
    setLines((cur) => cur.map((x) => (x.handle === handle ? { ...x, qty } : x)).filter((x) => x.qty > 0));

  const count = lines.reduce((a, l) => a + l.qty, 0);
  const total = lines.reduce((a, l) => a + l.qty * l.price, 0);
  const protein = lines.reduce((a, l) => a + l.qty * (l.protein ?? 40), 0);
  return <CartCtx.Provider value={{ lines, open, setOpen, add, setQty, count, total, protein }}>{children}</CartCtx.Provider>;
}
export const useCart = () => { const c = useContext(CartCtx); if (!c) throw new Error("CartProvider missing"); return c; };

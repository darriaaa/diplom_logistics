"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { optionMetadata, type LogisticsService } from "@/shared/lib/catalog";

export type CartItem = {
  cartItemId: string; // unique key: serviceId-options
  id: string; // service id
  titleUa: string;
  titleEn: string;
  price: number; // total unit price (base + selected options)
  basePrice: number; // original base price
  qty: number;
  selectedOptions: string[];
  etaUa: string;
  icon: string;
  accent: string;
  category: string;
};

type CartContextValue = {
  items: CartItem[];
  total: number;
  count: number;
  addToCart: (service: LogisticsService, selectedOptions?: string[]) => void;
  removeFromCart: (cartItemId: string) => void;
  increaseQty: (cartItemId: string) => void;
  decreaseQty: (cartItemId: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "nexroute-cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) setItems(JSON.parse(saved) as CartItem[]);
    } catch {
      setItems([]);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const value = useMemo<CartContextValue>(() => {
    const addToCart = (service: LogisticsService, selectedOptions: string[] = []) => {
      const optionsPrice = selectedOptions.reduce((sum, opt) => sum + (optionMetadata[opt]?.price || 0), 0);
      const unitPrice = service.price + optionsPrice;
      const cartItemId = `${service.id}-${[...selectedOptions].sort().join(",")}`;

      setItems((current) => {
        const exists = current.find((item) => item.cartItemId === cartItemId);
        if (exists) {
          return current.map((item) => item.cartItemId === cartItemId ? { ...item, qty: item.qty + 1 } : item);
        }
        return [
          ...current,
          {
            cartItemId,
            id: service.id,
            titleUa: service.titleUa,
            titleEn: service.titleEn,
            price: unitPrice,
            basePrice: service.price,
            qty: 1,
            selectedOptions,
            etaUa: service.etaUa,
            icon: service.icon,
            accent: service.accent,
            category: service.category,
          },
        ];
      });
    };

    const removeFromCart = (cartItemId: string) => setItems((current) => current.filter((item) => item.cartItemId !== cartItemId));
    const increaseQty = (cartItemId: string) => setItems((current) => current.map((item) => item.cartItemId === cartItemId ? { ...item, qty: item.qty + 1 } : item));
    const decreaseQty = (cartItemId: string) => {
      setItems((current) => current
        .map((item) => item.cartItemId === cartItemId ? { ...item, qty: Math.max(0, item.qty - 1) } : item)
        .filter((item) => item.qty > 0));
    };
    const clearCart = () => setItems([]);
    const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const count = items.reduce((sum, item) => sum + item.qty, 0);

    return { items, total, count, addToCart, removeFromCart, increaseQty, decreaseQty, clearCart };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}

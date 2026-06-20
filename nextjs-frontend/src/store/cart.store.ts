"use client";

import { create } from "zustand";
import type { CartItem } from "@/types/rental.type";

type CartState = {
  cartItems: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
};

export const useCartStore = create<CartState>((set) => ({
  cartItems: [],
  addToCart: (item) =>
    set((state) => ({
      cartItems: [...state.cartItems.filter((cartItem) => cartItem.productId !== item.productId), item]
    })),
  removeFromCart: (productId) =>
    set((state) => ({
      cartItems: state.cartItems.filter((item) => item.productId !== productId)
    })),
  clearCart: () => set({ cartItems: [] })
}));

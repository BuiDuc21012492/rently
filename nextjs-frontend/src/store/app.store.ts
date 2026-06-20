"use client";

import { create } from "zustand";

type AppState = {
  loading: boolean;
  globalError: string | null;
  setLoading: (loading: boolean) => void;
  setGlobalError: (globalError: string | null) => void;
};

export const useAppStore = create<AppState>((set) => ({
  loading: false,
  globalError: null,
  setLoading: (loading) => set({ loading }),
  setGlobalError: (globalError) => set({ globalError })
}));

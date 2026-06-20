import { create } from "zustand";

export type ExploreFilters = {
  keyword: string;
  categories: string[]; // category UUIDs
  minPrice: number | null;
  maxPrice: number | null;
  rating: number | null;
  distance: number | null;
  sort: string;
};

export type ExploreFilterStore = ExploreFilters & {
  setKeyword: (keyword: string) => void;
  setCategories: (categories: string[]) => void;
  toggleCategory: (categoryId: string) => void;
  setPriceRange: (min: number | null, max: number | null) => void;
  setRating: (rating: number | null) => void;
  setDistance: (distance: number | null) => void;
  setSort: (sort: string) => void;
  resetFilters: () => void;
  setFilters: (filters: Partial<ExploreFilters>) => void;
};

const initialFilters: ExploreFilters = {
  keyword: "",
  categories: [],
  minPrice: null,
  maxPrice: null,
  rating: null,
  distance: null,
  sort: "relevant"
};

export const useExploreFilterStore = create<ExploreFilterStore>((set) => ({
  ...initialFilters,
  setKeyword: (keyword) => set({ keyword }),
  setCategories: (categories) => set({ categories }),
  toggleCategory: (categoryId) =>
    set((state) => ({
      categories: state.categories.includes(categoryId)
        ? state.categories.filter((id) => id !== categoryId)
        : [...state.categories, categoryId]
    })),
  setPriceRange: (minPrice, maxPrice) => set({ minPrice, maxPrice }),
  setRating: (rating) => set({ rating }),
  setDistance: (distance) => set({ distance }),
  setSort: (sort) => set({ sort }),
  resetFilters: () => set(initialFilters),
  setFilters: (filters) => set((state) => ({ ...state, ...filters }))
}));

"use client";

import { useRouter } from "next/navigation";
import { ROUTES } from "@/constants/routes.constant";

const CATEGORIES = [
  { id: "all", label: "Tất cả", emoji: "✨", count: null },
  { id: "electronic", label: "Điện tử", emoji: "📷", count: 284 },
  { id: "sports", label: "Thể thao", emoji: "⚽", count: 156 },
  { id: "camping", label: "Dã ngoại", emoji: "⛺", count: 203 },
  { id: "music", label: "Âm nhạc", emoji: "🎸", count: 98 },
  { id: "vehicles", label: "Phương tiện", emoji: "🚲", count: 124 },
  { id: "household", label: "Gia dụng", emoji: "🏠", count: 77 },
  { id: "fashion", label: "Thời trang", emoji: "👗", count: 112 },
  { id: "tools", label: "Dụng cụ", emoji: "🔧", count: 65 },
];

interface CategoryPillsProps {
  selectedCat: string;
  onSelect: (id: string) => void;
}

export function CategoryPills({ selectedCat, onSelect }: CategoryPillsProps) {
  const router = useRouter();

  const handleSelect = (cat: (typeof CATEGORIES)[0]) => {
    onSelect(cat.id);
    const searchParam = cat.id === "all" ? "" : cat.label;
    router.push(`${ROUTES.explore}?keyword=${encodeURIComponent(searchParam)}`);
  };

  return (
    <section className="mt-10 bg-white py-4">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
          {CATEGORIES.map((cat) => {
            const isActive = selectedCat === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => handleSelect(cat)}
                className={`group flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? "bg-violet-600 text-white shadow-md shadow-violet-500/25"
                    : "border border-gray-200 bg-white text-gray-600 hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
                }`}
              >
                <span className="text-base leading-none">{cat.emoji}</span>
                <span>{cat.label}</span>
                {cat.count !== null && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-gray-100 text-gray-400 group-hover:bg-violet-100 group-hover:text-violet-500"
                    }`}
                  >
                    {cat.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

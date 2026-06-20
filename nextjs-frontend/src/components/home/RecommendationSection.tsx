"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { searchProducts } from "@/services/product.service";
import { ROUTES } from "@/constants/routes.constant";
import type { ProductSummary } from "@/types/product.type";
import { ProductCard } from "./ProductCard";

const CATEGORY_BLOCKS = [
  {
    id: "electronic",
    label: "Điện tử",
    emoji: "📷",
    keywords: ["máy ảnh", "flycam", "laptop"],
    bgColor: "from-blue-50 to-indigo-50",
    accentColor: "text-blue-600",
    badgeColor: "bg-blue-100 text-blue-700",
  },
  {
    id: "sports",
    label: "Thể thao",
    emoji: "⚽",
    keywords: ["thể thao", "bóng đá", "cầu lông"],
    bgColor: "from-green-50 to-emerald-50",
    accentColor: "text-green-600",
    badgeColor: "bg-green-100 text-green-700",
  },
  {
    id: "camping",
    label: "Dã ngoại",
    emoji: "⛺",
    keywords: ["lều", "cắm trại", "dã ngoại"],
    bgColor: "from-orange-50 to-amber-50",
    accentColor: "text-orange-600",
    badgeColor: "bg-orange-100 text-orange-700",
  },
  {
    id: "vehicles",
    label: "Phương tiện",
    emoji: "🚲",
    keywords: ["xe đạp", "xe máy", "phương tiện"],
    bgColor: "from-violet-50 to-purple-50",
    accentColor: "text-violet-600",
    badgeColor: "bg-violet-100 text-violet-700",
  },
];

interface CategoryBlockProps {
  block: (typeof CATEGORY_BLOCKS)[0];
}

function CategoryBlock({ block }: CategoryBlockProps) {
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    searchProducts({ keyword: block.keywords[0], size: 8 })
      .then((res) => setProducts(res.items))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [block.keywords]);

  const scroll = (dir: "left" | "right") => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir === "left" ? -260 : 260, behavior: "smooth" });
  };

  return (
    <div className={`rounded-3xl bg-gradient-to-br p-6 md:p-8 ${block.bgColor}`}>
      {/* Block Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{block.emoji}</span>
          <div>
            <h3 className={`text-xl font-black ${block.accentColor}`}>{block.label}</h3>
            <p className="text-xs text-gray-400">
              {products.length > 0 ? `${products.length}+ sản phẩm` : "Đang tải..."}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => scroll("left")}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm transition hover:shadow-md active:scale-95"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="h-3.5 w-3.5 text-gray-500">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
            </svg>
          </button>
          <button
            onClick={() => scroll("right")}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm transition hover:shadow-md active:scale-95"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="h-3.5 w-3.5 text-gray-500">
              <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
            </svg>
          </button>
          <Link
            href={`${ROUTES.explore}?keyword=${encodeURIComponent(block.label)}`}
            className={`ml-2 rounded-full px-3.5 py-1.5 text-xs font-bold transition hover:opacity-80 ${block.badgeColor}`}
          >
            Xem tất cả →
          </Link>
        </div>
      </div>

      {/* Product Carousel */}
      <div
        ref={scrollRef}
        className="mt-5 flex gap-4 overflow-x-auto pb-2 scrollbar-hide"
        style={{ scrollSnapType: "x mandatory" }}
      >
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="w-52 shrink-0 animate-pulse rounded-2xl bg-white/60 md:w-60"
                style={{ scrollSnapAlign: "start" }}
              >
                <div className="h-40 rounded-t-2xl bg-gray-200/60" />
                <div className="space-y-2 p-3.5">
                  <div className="h-3 w-2/3 rounded bg-gray-200/60" />
                  <div className="h-3 w-full rounded bg-gray-200/60" />
                  <div className="h-3 w-1/3 rounded bg-gray-200/60" />
                </div>
              </div>
            ))
          : products.length > 0
          ? products.map((prod) => (
              <div key={prod.id} style={{ scrollSnapAlign: "start" }}>
                <ProductCard product={prod} />
              </div>
            ))
          : (
            <div className="flex min-h-[160px] w-full items-center justify-center rounded-2xl bg-white/60 text-sm text-gray-400">
              Chưa có sản phẩm nào trong danh mục này
            </div>
          )}
      </div>
    </div>
  );
}

export function RecommendationSection() {
  return (
    <section className="mt-20 bg-white pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="relative mb-12 text-center">
          <p className="pointer-events-none absolute inset-0 flex select-none items-center justify-center text-6xl font-black uppercase text-gray-100 md:text-8xl">
            SHARIO
          </p>
          <div className="relative">
            <span className="inline-block rounded-full bg-violet-100 px-3 py-1 text-xs font-bold uppercase tracking-widest text-violet-600">
              Gợi ý cho bạn
            </span>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-gray-900 md:text-4xl">
              Có thể bạn cần
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-base text-gray-500">
              Khám phá hàng nghìn sản phẩm cho thuê từ người dùng gần bạn
            </p>
          </div>
        </div>

        {/* Category Blocks */}
        <div className="space-y-8">
          {CATEGORY_BLOCKS.map((block) => (
            <CategoryBlock key={block.id} block={block} />
          ))}
        </div>

        {/* View All CTA */}
        <div className="mt-12 text-center">
          <Link
            href={ROUTES.explore}
            className="inline-flex items-center gap-2 rounded-full border-2 border-violet-600 px-8 py-3.5 text-sm font-bold text-violet-600 transition-all duration-200 hover:bg-violet-600 hover:text-white hover:shadow-lg hover:shadow-violet-500/30"
          >
            Xem tất cả sản phẩm
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="h-4 w-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}

"use client";

import Link from "next/link";
import { memo } from "react";
import type { ProductSummary } from "@/types/product.type";

interface ProductCardProps {
  product: ProductSummary;
}

export const ProductCard = memo(function ProductCard({ product }: ProductCardProps) {
  const imageUrl =
    product.coverImageUrl ||
    "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=400&q=80";

  return (
    <Link
      href={`/product/${product.id}`}
      className="group relative flex w-52 shrink-0 flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-violet-100/50 md:w-60"
    >
      {/* Image */}
      <div className="relative h-40 overflow-hidden bg-gray-50">
        <img
          src={imageUrl}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
        />
        {/* Favorite button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/80 text-gray-400 shadow-sm backdrop-blur-sm transition-all duration-200 hover:text-red-500 hover:scale-110"
          aria-label="Yêu thích"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="h-3.5 w-3.5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
            />
          </svg>
        </button>
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col p-3.5">
        <div className="flex items-center justify-between text-[10px] font-semibold text-gray-400">
          <span className="truncate">{product.category?.name}</span>
          <span className="ml-2 flex shrink-0 items-center gap-0.5">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-2.5 w-2.5 text-yellow-400"
            >
              <path
                fillRule="evenodd"
                d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.006 5.404.434c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.434 2.082-5.005Z"
                clipRule="evenodd"
              />
            </svg>
            {product.averageRating ? product.averageRating.toFixed(1) : "Mới"}
          </span>
        </div>

        <h3 className="mt-1 line-clamp-2 text-sm font-bold leading-tight text-gray-900 transition-colors duration-200 group-hover:text-violet-600">
          {product.name}
        </h3>

        <div className="mt-1.5 flex items-center gap-1 text-[10px] text-gray-400">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-2.5 w-2.5 shrink-0"
          >
            <path
              fillRule="evenodd"
              d="m11.54 22.351.07.04.028.016a.76.76 0 0 0 .723 0l.028-.015.071-.041a16.975 16.975 0 0 0 1.144-.742 19.58 19.58 0 0 0 2.683-2.282c1.944-2.003 3.5-4.697 3.5-8.327a8 8 0 1 0-16 0c0 3.63 1.556 6.324 3.5 8.327a19.58 19.58 0 0 0 2.682 2.282 16.975 16.975 0 0 0 1.144.742Z"
              clipRule="evenodd"
            />
          </svg>
          <span className="truncate">{product.address}</span>
        </div>

        <div className="mt-auto pt-2.5">
          <span className="text-sm font-black text-violet-600">
            {product.pricePerDay.toLocaleString("vi-VN")}₫
          </span>
          <span className="text-[10px] font-medium text-gray-400"> / ngày</span>
        </div>
      </div>
    </Link>
  );
});

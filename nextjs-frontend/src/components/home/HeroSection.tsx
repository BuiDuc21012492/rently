"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ROUTES } from "@/constants/routes.constant";

/* ─────────────────────── Marquee images ─────────────────────── */
const MARQUEE_ITEMS = [
  {
    id: "sneakers",
    label: "Giày thể thao",
    img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=300&h=200&q=80",
  },
  {
    id: "tshirt",
    label: "Áo thun",
    img: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=300&h=200&q=80",
  },
  {
    id: "electronics",
    label: "Thiết bị điện tử",
    img: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=300&h=200&q=80",
  },
  {
    id: "camera",
    label: "Máy ảnh",
    img: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=300&h=200&q=80",
  },
  {
    id: "bicycle",
    label: "Xe đạp",
    img: "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=300&h=200&q=80",
  },
  {
    id: "sports",
    label: "Thiết bị thể thao",
    img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQCXlLyES7dZwF6OktxLUVgxl1cSbbeOHVv5whfQPC_TD3uiqmC02y6d6yP&s=10",
  },
  {
    id: "camping",
    label: "Lều cắm trại",
    img: "https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=300&h=200&q=80",
  },
  {
    id: "music",
    label: "Nhạc cụ",
    img: "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?auto=format&fit=crop&w=300&h=200&q=80",
  },
  {
    id: "bike2",
    label: "Xe đạp đua",
    img: "https://images.unsplash.com/photo-1544191696-102dbdaeeaa0?auto=format&fit=crop&w=300&h=200&q=80",
  },
  {
    id: "kayak",
    label: "Kayak",
    img: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=300&h=200&q=80",
  },
];

/* ─────────────────────── Stats ─────────────────────── */
const STATS = [
  { value: "4K+", label: "Món đồ" },
  { value: "1K+", label: "Người thuê" },
  { value: "30+", label: "Khu vực" },
];

/* ─────────────────────── Component ─────────────────────── */
export function HeroSection() {
  const router = useRouter();
  const [address, setAddress] = useState("");
  const [date, setDate] = useState("");
  const [query, setQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query) params.set("keyword", query);
    if (address) params.set("address", address);
    router.push(`${ROUTES.explore}?${params.toString()}`);
  };

  // Duplicate items so the loop is seamless
  const marqueeItems = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <section className="overflow-hidden">
      {/* ── Image Marquee Strip ── */}
      <div className="relative w-full overflow-hidden bg-white" style={{ height: 140 }}>
        {/* Fade edges */}
        <div className="pointer-events-none absolute left-0 top-0 z-10 h-full w-24 bg-gradient-to-r from-white to-transparent" />
        <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-24 bg-gradient-to-l from-white to-transparent" />

        {/* Scrolling track */}
        <div className="marquee-track flex h-full items-center gap-3 px-2">
          {marqueeItems.map((item, idx) => (
            <div
              key={`${item.id}-${idx}`}
              className="relative h-[120px] w-[180px] shrink-0 overflow-hidden rounded-xl"
              style={{ minWidth: 180 }}
            >
              <img
                src={item.img}
                alt={item.label}
                className="h-full w-full object-cover"
                loading="lazy"
                draggable={false}
              />
            </div>
          ))}
        </div>
      </div>

      {/* ── Hero Card ── */}
      <div
        className="relative flex min-h-[420px] flex-col items-center justify-center px-4 py-12"
        style={{
          background: "linear-gradient(135deg, #e8e4ff 0%, #d6ecff 50%, #e0f4ff 100%)",
        }}
      >
        {/* Stats — left side */}
        <div className="absolute left-6 top-1/2 hidden -translate-y-1/2 flex-col gap-6 lg:flex">
          {STATS.map((s) => (
            <div key={s.label}>
              <p className="text-2xl font-black" style={{ color: "#6C63FF" }}>{s.value}</p>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Center content */}
        <div className="w-full max-w-2xl text-center">
          {/* Brand */}
          <p
            className="mb-1 text-lg font-black tracking-wide"
            style={{ color: "#6C63FF" }}
          >
            Rently
          </p>

          {/* Main headline */}
          <h1
            className="text-5xl font-black leading-tight tracking-tight md:text-6xl"
            style={{
              color: "#6C63FF",
              WebkitTextStroke: "0px transparent",
            }}
          >
            Thuê Đồ Gần Bạn
          </h1>

          {/* Subtitle */}
          <p className="mx-auto mt-4 max-w-sm text-sm text-gray-500 md:text-base">
            Thuê đồ từ người xung quanh bạn. Nhanh chóng – tiện lợi – đúng lúc.
          </p>

          {/* Search bar */}
          <form
            onSubmit={handleSearch}
            className="mx-auto mt-8 flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg md:flex-row md:rounded-full"
          >
            {/* Location */}
            <div className="flex flex-col border-b border-gray-100 px-5 py-3 text-left md:border-b-0 md:border-r md:flex-1">
              <span className="text-[9px] font-black uppercase tracking-widest text-gray-400">
                Ở đâu?
              </span>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Hai Bà Trưng, HN"
                className="mt-0.5 w-full bg-transparent text-sm font-semibold text-gray-700 outline-none placeholder:text-gray-300"
              />
            </div>

            {/* Date */}
            <div className="flex flex-col border-b border-gray-100 px-5 py-3 text-left md:border-b-0 md:border-r md:flex-1">
              <span className="text-[9px] font-black uppercase tracking-widest text-gray-400">
                Khi nào?
              </span>
              <input
                type="text"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="Không giới hạn"
                className="mt-0.5 w-full bg-transparent text-sm font-semibold text-gray-700 outline-none placeholder:text-gray-300"
              />
            </div>

            {/* Keyword + Search button */}
            <div className="flex items-center px-5 py-3 md:flex-1">
              <div className="flex-1 text-left">
                <span className="text-[9px] font-black uppercase tracking-widest text-gray-400">
                  Bạn cần gì?
                </span>
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder='Thử "máy ảnh"'
                  className="mt-0.5 w-full bg-transparent text-sm font-semibold text-gray-700 outline-none placeholder:text-gray-300"
                />
              </div>
              <button
                type="submit"
                className="ml-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white shadow transition-all duration-200 hover:opacity-90 active:scale-95"
                style={{ background: "linear-gradient(135deg, #6C63FF, #7CC6FF)" }}
                aria-label="Tìm kiếm"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2.5}
                  stroke="currentColor"
                  className="h-4 w-4"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.637 10.637Z"
                  />
                </svg>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Marquee animation */}
      <style>{`
        @keyframes marquee {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .marquee-track {
          animation: marquee 35s linear infinite;
          width: max-content;
        }
        .marquee-track:hover {
          animation-play-state: paused;
        }
      `}</style>
    </section>
  );
}

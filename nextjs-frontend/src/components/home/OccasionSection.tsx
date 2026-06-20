"use client";

import Link from "next/link";
import { ROUTES } from "@/constants/routes.constant";

const OCCASIONS = [
  {
    id: "picnic",
    title: "Chuyến cắm trại",
    subtitle: "Lều, bếp, võng...",
    img: "https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "photo",
    title: "Buổi chụp ảnh",
    subtitle: "Máy ảnh, đèn flash...",
    img: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "party",
    title: "Tiệc tối nhà",
    subtitle: "Loa, đèn LED, bàn ghế...",
    img: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "travel",
    title: "Du lịch cuối tuần",
    subtitle: "Ba lô, lều, đồ thể thao...",
    img: "https://images.unsplash.com/photo-1501555088652-021faa106b9b?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "relax",
    title: "Cuối tuần thư giãn",
    subtitle: "Xe đạp, ván lướt, kayak...",
    img: "https://imgs.search.brave.com/fVgBmmj8_Ara8MteXkQ8NnpvkdCBM9nLQ6OEnQL2TzU/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9tZWRp/YS5pc3RvY2twaG90/by5jb20vaWQvMTk4/Mzc0MDI5OC92aS9h/bmgvbiVFMSVCQiVB/Ri12JUUxJUJBJUFE/bi0lQzQlOTElRTEl/QkIlOTluZy12aSVD/MyVBQW4tbCVDNiVC/MCVFMSVCQiU5QnQt/cyVDMyVCM25nLWNo/dXklQzMlQUFuLW5n/aGklRTElQkIlODdw/LWx1eSVFMSVCQiU4/N24tdCVFMSVCQSVB/RHAtbCVDNiVCMCVF/MSVCQiU5QnQtcyVD/MyVCM25nLXRyb25n/LW0lRTElQkIlOTl0/LWJ1JUUxJUJCJTk1/aS1sJUM2JUIwJUUx/JUJCJTlCdC1zJUMz/JUIzbmctbSVFMSVC/QiU5OXQtbSVDMyVB/Q25oLmpwZz9zPTYx/Mng2MTImdz0wJms9/MjAmYz1JOTB2aHp6/QUswYlpEN0cxd1J0/cFlYQ2R5ck9EZ0dj/MVV0WmlNTmlRRHRn/PQ",
  },
];

export function OccasionSection() {
  return (
    <section className="mt-20 bg-gradient-to-b from-white to-violet-50/30 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left: Editorial text */}
          <div className="lg:col-span-4">
            <span className="inline-block rounded-full bg-violet-100 px-3 py-1 text-xs font-bold uppercase tracking-widest text-violet-600">
              Mọi dịp
            </span>
            <h2 className="mt-4 text-4xl font-black leading-tight tracking-tight text-gray-900 md:text-5xl">
              Mỗi dịp,{" "}
              <span className="text-violet-600">đều có đồ.</span>
            </h2>
            <p className="mt-4 text-base leading-relaxed text-gray-500">
              Cắm trại, chụp ảnh, tiệc tùng... Dù dịp gì bạn cũng tìm được đồ thuê phù hợp ngay gần bạn.
            </p>
            <Link
              href={ROUTES.explore}
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-violet-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-violet-500/30 transition-all duration-200 hover:bg-violet-700 hover:shadow-lg hover:shadow-violet-500/40"
            >
              Xem tất cả
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2.5}
                stroke="currentColor"
                className="h-4 w-4"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
              </svg>
            </Link>
          </div>

          {/* Right: Bento Grid */}
          <div className="lg:col-span-8">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {/* Large card: spans 1 col, 2 rows on md */}
              <Link
                href={`${ROUTES.explore}?keyword=c%E1%BA%AFm+tr%E1%BA%A1i`}
                className="group relative col-span-2 overflow-hidden rounded-3xl md:col-span-1 md:row-span-2"
              >
                <img
                  src={OCCASIONS[0].img}
                  alt={OCCASIONS[0].title}
                  className="h-full min-h-[300px] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <div className="absolute bottom-0 left-0 p-5">
                  <h3 className="text-lg font-bold text-white">{OCCASIONS[0].title}</h3>
                  <p className="text-xs text-white/70">{OCCASIONS[0].subtitle}</p>
                </div>
              </Link>

              {/* Top-right small cards */}
              {OCCASIONS.slice(1, 3).map((occ) => (
                <Link
                  key={occ.id}
                  href={`${ROUTES.explore}?keyword=${encodeURIComponent(occ.title)}`}
                  className="group relative overflow-hidden rounded-2xl"
                >
                  <img
                    src={occ.img}
                    alt={occ.title}
                    className="h-36 w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <div className="absolute bottom-0 left-0 p-3">
                    <h3 className="text-sm font-bold text-white">{occ.title}</h3>
                    <p className="text-[10px] text-white/60">{occ.subtitle}</p>
                  </div>
                </Link>
              ))}

              {/* Bottom row: 2 medium cards */}
              {OCCASIONS.slice(3, 5).map((occ) => (
                <Link
                  key={occ.id}
                  href={`${ROUTES.explore}?keyword=${encodeURIComponent(occ.title)}`}
                  className="group relative overflow-hidden rounded-2xl"
                >
                  <img
                    src={occ.img}
                    alt={occ.title}
                    className="h-40 w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <div className="absolute bottom-0 left-0 p-3">
                    <h3 className="text-sm font-bold text-white">{occ.title}</h3>
                    <p className="text-[10px] text-white/60">{occ.subtitle}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

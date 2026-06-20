"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { getProductDetail } from "@/services/product.service";
import { createRental } from "@/services/rental.service";
import { useAuthStore } from "@/store/auth.store";
import { ROUTES } from "@/constants/routes.constant";
import type { ProductDetail } from "@/types/product.type";

// Mock Owner profiles mapping
const mockOwners = [
  {
    name: "Trần Minh Đức",
    username: "@tranminhduc",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
    verified: true,
    rating: "4.9",
    rentals: "512 lượt thuê"
  },
  {
    name: "Trần Thị Hương",
    username: "@huongtran",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
    verified: true,
    rating: "4.8",
    rentals: "245 lượt thuê"
  },
  {
    name: "Nguyễn Quốc Bảo",
    username: "@baonguyen",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
    verified: true,
    rating: "4.9",
    rentals: "318 lượt thuê"
  }
];

// Helper to get mock image gallery for product
const getProductImages = (productName: string, categoryName: string) => {
  const name = productName.toLowerCase();
  const cat = categoryName.toLowerCase();
  
  if (name.includes("máy ảnh") || name.includes("camera") || name.includes("canon") || name.includes("sony")) {
    return [
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1617005082133-548c4dd27f35?auto=format&fit=crop&w=1200&q=80"
    ];
  }
  if (name.includes("xe đạp") || name.includes("bike") || cat.includes("phương tiện")) {
    return [
      "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1532298229144-0ec0c57515c7?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1485965093186-56a978cf982c?auto=format&fit=crop&w=1200&q=80"
    ];
  }
  if (name.includes("lều") || name.includes("camp") || cat.includes("dã ngoại")) {
    return [
      "https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?auto=format&fit=crop&w=1200&q=80"
    ];
  }
  if (name.includes("flycam") || name.includes("drone") || name.includes("mavic")) {
    return [
      "https://images.unsplash.com/photo-1527977966376-1c8408f9f108?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1473968512647-3e447244af8f?auto=format&fit=crop&w=1200&q=80"
    ];
  }
  if (name.includes("loa") || name.includes("bluetooth") || name.includes("jbl") || cat.includes("âm nhạc")) {
    return [
      "https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1593121925328-369ec94e581b?auto=format&fit=crop&w=1200&q=80"
    ];
  }
  if (name.includes("chiếu") || name.includes("epson") || name.includes("projector")) {
    return [
      "https://images.unsplash.com/photo-1535016120720-40c646be5580?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1626379616459-b2ce1d9decbc?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1574267431629-2e570f030c1b?auto=format&fit=crop&w=1200&q=80"
    ];
  }
  return [
    "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=80"
  ];
};

// Helper to get features list for product
const getProductFeatures = (productName: string) => {
  const name = productName.toLowerCase();
  if (name.includes("máy ảnh") || name.includes("camera") || name.includes("canon") || name.includes("sony")) {
    return [
      { id: 1, text: "Cảm biến Full-Frame 45MP" },
      { id: 2, text: "Quay video RAW 8K" },
      { id: 3, text: "Chống rung trong thân máy" },
      { id: 4, text: "Khe cắm thẻ kép" }
    ];
  }
  if (name.includes("xe đạp") || name.includes("bike")) {
    return [
      { id: 1, text: "Khung hợp kim nhôm siêu nhẹ" },
      { id: 2, text: "Bộ truyền động Shimano 24 tốc độ" },
      { id: 3, text: "Phanh đĩa dầu thủy lực an toàn" },
      { id: 4, text: "Phuộc nhún giảm chấn êm ái" }
    ];
  }
  if (name.includes("lều") || name.includes("camp")) {
    return [
      { id: 1, text: "Chất liệu chống thấm nước PU3000" },
      { id: 2, text: "Kích thước rộng rãi cho 4 người" },
      { id: 3, text: "Khung carbon chịu lực gió lớn" },
      { id: 4, text: "Lưới chống côn trùng thoáng khí" }
    ];
  }
  if (name.includes("flycam") || name.includes("drone") || name.includes("mavic")) {
    return [
      { id: 1, text: "Cảm biến CMOS 4/3 Hasselblad" },
      { id: 2, text: "Thời gian bay tối đa 46 phút" },
      { id: 3, text: "Truyền video HD 15km O3+" },
      { id: 4, text: "Tránh vật cản đa hướng APAS 5.0" }
    ];
  }
  return [
    { id: 1, text: "Thiết kế hiện đại, thông minh" },
    { id: 2, text: "Độ bền bỉ và độ hoàn thiện cao" },
    { id: 3, text: "Dễ dàng sử dụng và tháo lắp" },
    { id: 4, text: "Tiết kiệm năng lượng, hiệu quả cao" }
  ];
};

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const productId = params?.id as string;

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Custom states for interactive elements
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [showShareTooltip, setShowShareTooltip] = useState(false);

  // Rental Dates State
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [rentalDays, setRentalDays] = useState(0);
  const [totalPrice, setTotalPrice] = useState(0);
  
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    if (!productId) return;

    getProductDetail(productId)
      .then((res) => {
        setProduct(res);
      })
      .catch((err) => {
        console.error("Lỗi khi tải chi tiết sản phẩm:", err);
        setError("Không thể tải thông tin sản phẩm này.");
      })
      .finally(() => setLoading(false));
  }, [productId]);

  // Calculate rental duration and price dynamically
  useEffect(() => {
    if (!startDate || !endDate || !product) {
      setRentalDays(0);
      setTotalPrice(0);
      return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    
    if (end < start) {
      setRentalDays(0);
      setTotalPrice(0);
      return;
    }

    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    
    setRentalDays(diffDays);
    setTotalPrice(diffDays * product.pricePerDay * quantity);
  }, [startDate, endDate, product, quantity]);

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push(ROUTES.login);
      return;
    }
    if (!product) return;

    if (!startDate || !endDate) {
      setError("Vui lòng chọn ngày nhận và ngày trả trên lịch.");
      return;
    }

    setError(null);
    setBooking(true);
    try {
      const rental = await createRental({
        productId: product.id,
        startDate,
        endDate
      });
      setSuccess(true);
      setTimeout(() => {
        router.push(`/payment/${rental.id}`);
      }, 1500);
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.message ||
          "Đơn thuê bị trùng lịch hoặc có lỗi xảy ra. Vui lòng kiểm tra lại."
      );
    } finally {
      setBooking(false);
    }
  };

  const images = useMemo(() => {
    if (!product) return [];
    if (product.images && product.images.length > 0) {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.replace("/api", "") ?? "http://localhost:8081";
      return product.images.map((img) =>
        img.imageUrl.startsWith("http") ? img.imageUrl : `${baseUrl}${img.imageUrl}`
      );
    }
    return getProductImages(product.name, product.category.name);
  }, [product]);

  const features = useMemo(() => {
    if (!product) return [];
    return getProductFeatures(product.name);
  }, [product]);

  const owner = useMemo(() => {
    if (!product) return mockOwners[0];
    const index = product.name.charCodeAt(0) % mockOwners.length;
    return mockOwners[index];
  }, [product]);

  // Calendar configuration (Feb and Mar 2026)
  const marBooked = [3, 4, 5, 10, 21];

  const handleDateClick = (day: number, month: 'feb' | 'mar') => {
    const monthStr = month === 'feb' ? '02' : '03';
    const dateStr = `2026-${monthStr}-${String(day).padStart(2, '0')}`;
    
    if (month === 'mar' && marBooked.includes(day)) return;

    if (!startDate || (startDate && endDate)) {
      setStartDate(dateStr);
      setEndDate("");
    } else {
      const start = new Date(startDate);
      const clicked = new Date(dateStr);
      if (clicked < start) {
        setStartDate(dateStr);
        setEndDate("");
      } else {
        setEndDate(dateStr);
      }
    }
  };

  const isSelected = (day: number, month: 'feb' | 'mar') => {
    const monthStr = month === 'feb' ? '02' : '03';
    const dateStr = `2026-${monthStr}-${String(day).padStart(2, '0')}`;
    return startDate === dateStr || endDate === dateStr;
  };

  const isInRange = (day: number, month: 'feb' | 'mar') => {
    if (!startDate || !endDate) return false;
    const monthStr = month === 'feb' ? '02' : '03';
    const dateStr = `2026-${monthStr}-${String(day).padStart(2, '0')}`;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const current = new Date(dateStr);
    return current > start && current < end;
  };

  const getCellClass = (day: number, month: 'feb' | 'mar') => {
    const monthStr = month === 'feb' ? '02' : '03';
    const dateStr = `2026-${monthStr}-${String(day).padStart(2, '0')}`;
    const isBooked = month === 'mar' && marBooked.includes(day);
    const isStart = startDate === dateStr;
    const isEnd = endDate === dateStr;
    const isSel = isStart || isEnd;
    const inRange = isInRange(day, month);

    if (isBooked) {
      return "relative text-gray-300 line-through cursor-not-allowed text-center py-1.5 text-xs font-semibold";
    }
    if (isSel) {
      return "bg-violet-600 text-white rounded-full text-center py-1.5 text-xs font-bold cursor-pointer relative z-10 shadow-sm shadow-violet-500/20";
    }
    if (inRange) {
      return "bg-violet-100 text-violet-700 rounded-full text-center py-1.5 text-xs font-bold cursor-pointer";
    }
    return "text-gray-700 hover:bg-gray-100 rounded-full text-center py-1.5 text-xs font-semibold cursor-pointer transition";
  };

  const handleShareClick = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setShowShareTooltip(true);
      setTimeout(() => setShowShareTooltip(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-violet-600 border-t-transparent" />
      </div>
    );
  }

  if (error && !product) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16 text-center">
        <div className="rounded-2xl border border-red-100 bg-red-50 p-8 text-red-700">
          <p className="font-bold">{error}</p>
          <button
            onClick={() => router.push(ROUTES.explore)}
            className="mt-4 rounded-xl bg-red-600 px-6 py-2 text-white font-semibold hover:bg-red-700 transition"
          >
            Quay lại khám phá
          </button>
        </div>
      </div>
    );
  }

  if (!product) return null;

  // Format price from 225000 -> 225K
  const formattedPrice = product.pricePerDay >= 1000
    ? `${Math.floor(product.pricePerDay / 1000)}K`
    : `${product.pricePerDay}đ`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-10">
      
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-xs font-medium text-gray-500 overflow-x-auto whitespace-nowrap">
        <Link href={ROUTES.home} className="hover:text-violet-600 transition">Trang chủ</Link>
        <span>/</span>
        <Link href={ROUTES.explore} className="hover:text-violet-600 transition">Khám phá</Link>
        <span>/</span>
        <span className="text-gray-400 capitalize">{product.category.name}</span>
        <span>/</span>
        <span className="text-gray-900 font-semibold max-w-[200px] truncate">{product.name}</span>
      </nav>

      {success && (
        <div className="mb-6 rounded-2xl bg-emerald-50 border border-emerald-100 p-4 text-sm text-emerald-700 font-bold text-center">
          Đặt thuê thành công! Hệ thống đang chuyển hướng tới trang cá nhân của bạn...
        </div>
      )}

      {error && (
        <div className="mb-6 rounded-2xl bg-red-50 border border-red-100 p-4 text-sm text-red-700 font-bold text-center">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        
        {/* Left Column: Media & details */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Custom Carousel */}
          <div className="relative group rounded-2xl overflow-hidden bg-black aspect-[16/9]">
            <img
              src={images[activeImageIndex]}
              alt={`${product.name} - ${activeImageIndex + 1}`}
              className="h-full w-full object-cover select-none transition duration-500"
            />
            
            {/* Arrows */}
            <button
              onClick={() => setActiveImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1))}
              className="absolute left-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-md backdrop-blur-sm text-gray-800 hover:bg-white hover:scale-105 transition"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
              </svg>
            </button>
            <button
              onClick={() => setActiveImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1))}
              className="absolute right-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-md backdrop-blur-sm text-gray-800 hover:bg-white hover:scale-105 transition"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
              </svg>
            </button>

            {/* Counter */}
            <div className="absolute right-4 bottom-4 rounded-lg bg-black/60 px-3 py-1.5 text-xs font-bold text-white tracking-widest backdrop-blur-sm">
              {activeImageIndex + 1}/{images.length}
            </div>
          </div>

          {/* Thumbnails */}
          <div className="flex gap-3 overflow-x-auto pb-2">
            {images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setActiveImageIndex(idx)}
                className={`h-16 w-24 flex-shrink-0 rounded-xl overflow-hidden border-2 transition ${
                  activeImageIndex === idx ? "border-violet-600 scale-95 shadow-md" : "border-gray-200 hover:border-gray-400"
                }`}
              >
                <img src={img} alt="thumbnail" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>

          {/* Product Title row & Actions */}
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pt-2">
            <div className="space-y-2">
              <h1 className="text-2xl md:text-3xl font-extrabold text-violet-950 tracking-tight leading-tight">
                {product.name}
              </h1>
              
              {/* Stars, Reviews count, Location */}
              <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-gray-400">
                <span className="flex items-center gap-1 text-amber-500 bg-amber-50 px-2.5 py-1 rounded-full">
                  ★ 4.9 <span className="text-gray-400 font-semibold">(128)</span>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1.5 text-gray-500 bg-gray-50 px-2.5 py-1 rounded-full">
                  📍 {product.address}
                </span>
              </div>

              {/* Price & availability info */}
              <div className="flex items-baseline gap-2 pt-1">
                <span className="text-2xl font-black text-violet-600">{formattedPrice}</span>
                <span className="text-sm font-semibold text-gray-400">/ ngày</span>
                <span className="text-xs font-bold text-gray-400 bg-gray-50 border border-gray-100 rounded-full px-2.5 py-1 ml-2">
                  {quantity > 1 ? "2 có sẵn" : "2 có sẵn"}
                </span>
              </div>
            </div>

            {/* Favorite / Share Buttons */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={() => setIsFavorite(!isFavorite)}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 bg-white shadow-sm hover:bg-gray-50 transition active:scale-95 group"
                title="Yêu thích"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill={isFavorite ? "red" : "none"}
                  stroke={isFavorite ? "red" : "currentColor"}
                  strokeWidth={2}
                  className={`w-5.5 h-5.5 text-gray-400 group-hover:text-red-500 transition ${isFavorite ? "scale-110" : ""}`}
                >
                  <path d="m11.645 20.91l-.007-.003l-.003-.001l-.006-.003l-.007-.003l-.011-.005l-.015-.007l-.027-.014l-.049-.026l-.089-.048a20.3 20.3 0 0 1-1.859-.97a24.5 24.5 0 0 1-3.511-2.11C4.839 16.368 2 13.6 2 9.437C2 5.993 4.8 3.2 8.25 3.2c1.724 0 3.287.8 4.25 2.07C13.463 4 15.027 3.2 16.75 3.2C20.2 3.2 23 5.993 23 9.437c0 4.163-2.839 6.93-4.234 8.167a24.27 24.27 0 0 1-3.51 2.11a20.298 20.298 0 0 1-1.86.97l-.089.048l-.049.026l-.027.014l-.015.007l-.011.004l-.007.003l-.006.003l-.003.001l-.007.002zm0 0l.008-.002v-.001z" />
                </svg>
              </button>
              
              <div className="relative">
                <button
                  onClick={handleShareClick}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 bg-white shadow-sm hover:bg-gray-50 transition active:scale-95 text-gray-400 hover:text-violet-600"
                  title="Chia sẻ"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 1 0 0 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186 9.566-5.314m-9.566 7.5 9.566 5.314m0 0a2.25 2.25 0 1 0 3.935 2.186 2.25 2.25 0 0 0-3.935-2.186Zm0-12.814a2.25 2.25 0 1 0 3.933-2.185 2.25 2.25 0 0 0-3.933 2.185Z" />
                  </svg>
                </button>
                {showShareTooltip && (
                  <div className="absolute right-0 top-full mt-2 z-20 rounded-xl bg-violet-950 text-white text-[10px] font-bold px-3 py-1.5 shadow-md whitespace-nowrap animate-in fade-in zoom-in-95 duration-150">
                    Đã sao chép liên kết!
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Owner Profile Card */}
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="relative h-14 w-14 shrink-0 rounded-full bg-gray-50">
                <img
                  src={owner.avatar}
                  alt={owner.name}
                  className="h-full w-full rounded-full object-cover border border-gray-100"
                />
                {owner.verified && (
                  <span className="absolute bottom-0 right-0 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-blue-500 border-2 border-white text-white text-[8px]">
                    ✓
                  </span>
                )}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h3 className="font-extrabold text-violet-950 text-sm leading-none">{owner.name}</h3>
                  <span className="text-xs text-gray-400 font-semibold">{owner.username}</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-gray-400 font-bold">
                  <span className="text-blue-500 bg-blue-50/50 border border-blue-100/50 rounded-full px-2 py-0.5 text-[10px]">
                    Đã xác minh
                  </span>
                  <span>•</span>
                  <span className="text-amber-500">★ {owner.rating}</span>
                  <span>•</span>
                  <span className="text-gray-500 font-semibold">{owner.rentals}</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={() => router.push(ROUTES.profile)}
                className="text-xs font-bold text-gray-500 hover:text-violet-600 transition pr-2"
              >
                Xem hồ sơ &gt;
              </button>
              <button
                onClick={() => alert("Chức năng nhắn tin đang được phát triển!")}
                className="rounded-xl border border-violet-100 bg-violet-50 px-4.5 py-2 text-xs font-bold text-violet-600 hover:bg-violet-100 transition active:scale-95 flex items-center gap-1.5"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 9.75a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375m-13.9-2.75h19.001c.675 0 1.226.504 1.226 1.125v11.25c0 .621-.551 1.125-1.226 1.125H5.474L2 22.875V8.125c0-.621.55-.125 1.225-1.125Z" />
                </svg>
                Liên hệ
              </button>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-3 pt-2">
            <h2 className="text-lg font-black text-violet-950">Về món đồ này</h2>
            <p className="text-sm leading-relaxed text-gray-600 whitespace-pre-line bg-gray-50/50 border border-gray-100/50 rounded-2xl p-5">
              {product.description || "Chưa có mô tả chi tiết cho sản phẩm này."}
            </p>
          </div>

          {/* Features Grid */}
          <div className="space-y-3">
            <h2 className="text-lg font-black text-violet-950">Tính năng</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {features.map((feat) => (
                <div key={feat.id} className="flex items-center bg-violet-50/30 border border-violet-100/30 rounded-xl p-4 transition duration-200 hover:bg-violet-50/60 hover:border-violet-100/60">
                  <span className="text-2xl font-black text-violet-600/80 pr-4 w-8 shrink-0">{feat.id}</span>
                  <span className="text-sm font-bold text-violet-950">{feat.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Reviews Rating Breakdown */}
          <div className="space-y-4 pt-2">
            <h2 className="text-lg font-black text-violet-950">Đánh giá (3)</h2>
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm flex flex-col md:flex-row items-center gap-8">
              
              {/* Score summary */}
              <div className="text-center md:border-r md:border-gray-100 md:pr-8 shrink-0">
                <div className="text-5xl font-black text-violet-950">4.7</div>
                <div className="flex justify-center gap-0.5 text-amber-500 my-2">
                  ★ ★ ★ ★ ★
                </div>
                <div className="text-xs font-bold text-gray-400">3 đánh giá</div>
              </div>

              {/* Progress bars */}
              <div className="flex-1 w-full space-y-2">
                {[
                  { star: 5, pct: 66, count: 2 },
                  { star: 4, pct: 33, count: 1 },
                  { star: 3, pct: 0, count: 0 },
                  { star: 2, pct: 0, count: 0 },
                  { star: 1, pct: 0, count: 0 }
                ].map((row) => (
                  <div key={row.star} className="flex items-center gap-3 text-xs font-bold text-gray-400">
                    <span className="w-3 text-gray-500">{row.star}</span>
                    <span className="text-[10px] text-amber-500">★</span>
                    <div className="h-2 flex-1 rounded-full bg-gray-100 overflow-hidden">
                      <div className="h-full bg-amber-400 rounded-full transition-all duration-500" style={{ width: `${row.pct}%` }} />
                    </div>
                    <span className="w-4 text-right font-medium text-gray-500">{row.count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Reviews list */}
            <div className="space-y-4">
              {[
                {
                  name: "Trần Thị Hương",
                  avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80",
                  time: "2 tuần trước",
                  rating: 5,
                  comment: "Đồ đúng nhận mô tả, chủ cho thuê rất nhiệt tình hướng dẫn. Chắc chắn sẽ thuê lại!"
                },
                {
                  name: "Nguyễn Quốc Bảo",
                  avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80",
                  time: "1 tháng trước",
                  rating: 5,
                  comment: "Trải nghiệm rất tốt, nhận hàng nhanh, trả hàng dễ dàng. Giá cả hợp lý."
                },
                {
                  name: "Lê Minh Châu",
                  avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80",
                  time: "1 tháng trước",
                  rating: 5,
                  comment: "Đồ tốt, đáng tiền thuê. Lấy hàng và trả lại rất thuận tiện."
                }
              ].map((rev, idx) => (
                <div key={idx} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img src={rev.avatar} alt={rev.name} className="h-10 w-10 rounded-full object-cover" />
                      <div>
                        <h4 className="text-sm font-extrabold text-violet-950">{rev.name}</h4>
                        <div className="flex items-center gap-1.5 text-[10px] text-amber-500 font-bold mt-0.5">
                          {"★".repeat(rev.rating)}
                          <span className="text-gray-400 font-semibold ml-1.5">{rev.time}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-gray-600 font-medium">
                    {rev.comment}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Related Products Section */}
          <div className="space-y-4 pt-4">
            <h2 className="text-lg font-black text-violet-950">Món tương tự</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {[
                {
                  id: "flycam-dji-mavic-3-pro",
                  name: "Flycam DJI Mavic 3 Pro",
                  price: "275K",
                  rating: "4.9",
                  location: "Cầu Giấy, Hà Nội",
                  img: "https://images.unsplash.com/photo-1527977966376-1c8408f9f108?auto=format&fit=crop&w=400&q=80"
                },
                {
                  id: "may-anh-sony-a7-iv",
                  name: "Máy ảnh Sony A7 IV Full..",
                  price: "200K",
                  rating: "4.8",
                  location: "Tây Hồ, Hà Nội",
                  img: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=400&q=80"
                },
                {
                  id: "loa-bluetooth-di-dong-jbl",
                  name: "Loa Bluetooth di động JBL",
                  price: "40K",
                  rating: "4.6",
                  location: "Quận 1, TP.HCM",
                  img: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=400&q=80"
                },
                {
                  id: "may-chieu-epson-home",
                  name: "Máy chiếu Epson Home..",
                  price: "140K",
                  rating: "4.7",
                  location: "Long Biên, Hà Nội",
                  img: "https://images.unsplash.com/photo-1535016120720-40c646be5580?auto=format&fit=crop&w=400&q=80"
                }
              ].map((item) => (
                <div
                  key={item.id}
                  onClick={() => router.push(ROUTES.explore)}
                  className="group rounded-2xl border border-gray-100 bg-white overflow-hidden shadow-sm hover:shadow-md transition cursor-pointer"
                >
                  <div className="relative aspect-square overflow-hidden bg-gray-50">
                    <img
                      src={item.img}
                      alt={item.name}
                      className="h-full w-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    
                    {/* Price tag */}
                    <div className="absolute bottom-3 left-3 rounded-lg bg-violet-950/95 text-white font-bold text-[10px] px-2.5 py-1">
                      {item.price}/ngày
                    </div>

                    {/* Heart icon */}
                    <button className="absolute top-3 right-3 h-8 w-8 flex items-center justify-center rounded-full bg-white/95 shadow-sm text-gray-400 hover:text-red-500 transition">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
                      </svg>
                    </button>
                  </div>
                  <div className="p-3.5 space-y-1.5">
                    <h4 className="font-extrabold text-xs text-violet-950 group-hover:text-violet-600 transition truncate">{item.name}</h4>
                    <div className="flex items-center justify-between text-[10px] text-gray-400 font-bold">
                      <span className="text-amber-500">★ {item.rating}</span>
                      <span className="font-medium">{item.location}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Sticky booking panel */}
        <div className="lg:col-span-4 lg:sticky lg:top-20 space-y-6">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-md space-y-5">
            
            {/* Interactive Calendar widget */}
            <div className="space-y-4">
              
              {/* Calendar Title / Controls */}
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  className="text-gray-400 hover:text-gray-600"
                  onClick={() => alert("Tính năng chuyển tháng đang được cập nhật!")}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
                  </svg>
                </button>
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-black text-violet-950 uppercase tracking-wider">
                    Tháng Hai 2026 — Tháng Ba
                  </h3>
                  <span className="text-[10px] font-bold text-gray-400 bg-gray-50 border border-gray-100 rounded-full px-2 py-0.5">
                    1 thg
                  </span>
                </div>
                <button
                  type="button"
                  className="text-gray-400 hover:text-gray-600"
                  onClick={() => alert("Tính năng chuyển tháng đang được cập nhật!")}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                  </svg>
                </button>
              </div>

              {/* Stack of double month calendar */}
              <div className="space-y-4">
                
                {/* Month 1: Feb 2026 */}
                <div className="space-y-2">
                  <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-extrabold text-gray-400">
                    <div>CN</div>
                    <div>T2</div>
                    <div>T3</div>
                    <div>T4</div>
                    <div>T5</div>
                    <div>T6</div>
                    <div>T7</div>
                  </div>
                  
                  {/* Feb grid (Feb starts Sunday, 28 days) */}
                  <div className="grid grid-cols-7 gap-1">
                    {Array.from({ length: 28 }, (_, i) => i + 1).map((day) => (
                      <button
                        key={`feb-${day}`}
                        type="button"
                        onClick={() => handleDateClick(day, 'feb')}
                        className={getCellClass(day, 'feb')}
                      >
                        {day}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Month 2: Mar 2026 */}
                <div className="space-y-2 pt-2 border-t border-gray-50">
                  <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-extrabold text-gray-400">
                    <div>CN</div>
                    <div>T2</div>
                    <div>T3</div>
                    <div>T4</div>
                    <div>T5</div>
                    <div>T6</div>
                    <div>T7</div>
                  </div>
                  
                  {/* Mar grid (Mar starts Sunday, 31 days) */}
                  <div className="grid grid-cols-7 gap-1">
                    {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                      <button
                        key={`mar-${day}`}
                        type="button"
                        onClick={() => handleDateClick(day, 'mar')}
                        className={getCellClass(day, 'mar')}
                      >
                        {day}
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              {/* Legends */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-[9px] font-bold text-gray-400 border-t border-gray-50">
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-2 w-2 rounded-full bg-violet-600" />
                  Đã chọn
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-2 w-2 rounded-full bg-violet-100" />
                  Trong khoảng
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-2 w-2 rounded-full bg-gray-200" />
                  Đã đặt
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-2 w-2 rounded-full border border-gray-200" />
                  Trống
                </span>
              </div>

            </div>

            <hr className="border-gray-50" />

            <form onSubmit={handleBooking} className="space-y-4">
              
              {/* Receipt / Return Boxes */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-gray-100 bg-gray-50/50 p-3 space-y-1">
                  <span className="text-[10px] font-black text-violet-600 uppercase tracking-wider block">Nhận</span>
                  <span className="text-sm font-extrabold text-violet-950 block">
                    {startDate ? new Date(startDate).toLocaleDateString("vi-VN") : "—"}
                  </span>
                </div>

                <div className="rounded-xl border border-gray-100 bg-gray-50/50 p-3 space-y-1">
                  <span className="text-[10px] font-black text-violet-600 uppercase tracking-wider block">Trả</span>
                  <span className="text-sm font-extrabold text-violet-950 block">
                    {endDate ? new Date(endDate).toLocaleDateString("vi-VN") : "—"}
                  </span>
                </div>
              </div>

              {/* Quantity input */}
              <div className="flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50/50 px-4 py-2.5">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-black text-violet-600 uppercase tracking-wider block">Số lượng</span>
                  <span className="text-xs font-bold text-gray-400">2 có sẵn</span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    className="h-7 w-7 flex items-center justify-center rounded-lg border border-gray-200 bg-white font-bold text-gray-500 hover:bg-gray-100 disabled:opacity-50 transition"
                  >
                    —
                  </button>
                  <span className="text-sm font-extrabold text-violet-950">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(2, q + 1))}
                    disabled={quantity >= 2}
                    className="h-7 w-7 flex items-center justify-center rounded-lg border border-gray-200 bg-white font-bold text-gray-500 hover:bg-gray-100 disabled:opacity-50 transition"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Duration Summary */}
              {rentalDays > 0 && (
                <div className="rounded-2xl bg-violet-50/50 border border-violet-100/50 p-4 space-y-2 text-xs">
                  <div className="flex justify-between text-gray-500 font-bold">
                    <span>Số ngày thuê:</span>
                    <span className="font-extrabold text-violet-950">{rentalDays} ngày</span>
                  </div>
                  <div className="flex justify-between text-gray-500 font-bold">
                    <span>Số lượng:</span>
                    <span className="font-extrabold text-violet-950">{quantity} chiếc</span>
                  </div>
                  <div className="flex justify-between text-gray-500 font-bold">
                    <span>Tiền thuê đồ:</span>
                    <span className="font-extrabold text-violet-950">{totalPrice.toLocaleString("vi-VN")}đ</span>
                  </div>
                  <div className="flex justify-between text-gray-500 font-bold">
                    <span>Tiền đặt cọc (hoàn lại):</span>
                    <span className="font-extrabold text-violet-950">{(product.depositAmount * quantity).toLocaleString("vi-VN")}đ</span>
                  </div>
                  <hr className="border-violet-100" />
                  <div className="flex justify-between text-sm font-black text-violet-950">
                    <span>Tổng cộng:</span>
                    <span className="text-violet-600 text-base">{(totalPrice + product.depositAmount * quantity).toLocaleString("vi-VN")}đ</span>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col gap-3">
                <button
                  type="submit"
                  disabled={booking || success}
                  className="w-full rounded-xl bg-violet-600 hover:bg-violet-700 py-3.5 font-bold text-white transition active:scale-95 shadow-md shadow-violet-500/10 disabled:bg-violet-300"
                >
                  {booking ? "Đang xử lý..." : user ? "Đặt ngay" : "Đăng nhập để đặt"}
                </button>
                
                <button
                  type="button"
                  onClick={() => alert("Chức năng nhắn tin đang được phát triển!")}
                  className="w-full rounded-xl border border-violet-100 bg-white hover:bg-violet-50 py-3.5 font-bold text-violet-600 transition active:scale-95 flex items-center justify-center gap-2"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 9.75a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375m-13.9-2.75h19.001c.675 0 1.226.504 1.226 1.125v11.25c0 .621-.551 1.125-1.226 1.125H5.474L2 22.875V8.125c0-.621.55-.125 1.225-1.125Z" />
                  </svg>
                  Nhắn tin
                </button>
              </div>

            </form>
          </div>
        </div>

      </div>
    </div>
  );
}


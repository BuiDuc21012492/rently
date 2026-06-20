"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import { useExploreFilterStore, type ExploreFilters } from "@/store/explore-filter-store";
import { searchProducts, getCategories } from "@/services/product.service";
import { ROUTES } from "@/constants/routes.constant";

const PRICE_PRESETS = [
  { label: "200K", value: 200000 },
  { label: "500K", value: 500000 },
  { label: "1M", value: 1000000 },
  { label: "2M", value: 2000000 },
  { label: "5M", value: 5000000 }
];

const RATING_OPTIONS = [
  { label: "Tất cả", value: null },
  { label: "Trên 4.0 ★", value: 4.0 },
  { label: "Trên 4.5 ★", value: 4.5 },
  { label: "Trên 4.8 ★", value: 4.8 }
];

const DISTANCE_OPTIONS = [
  { label: "Tất cả", value: null },
  { label: "5 km", value: 5 },
  { label: "10 km", value: 10 },
  { label: "20 km", value: 20 },
  { label: "50 km", value: 50 }
];

const SORT_OPTIONS = [
  { label: "Phù hợp nhất", value: "relevant" },
  { label: "Mới nhất", value: "newest" },
  { label: "Giá: Thấp → Cao", value: "price_asc" },
  { label: "Giá: Cao → Thấp", value: "price_desc" },
  { label: "Đánh giá cao", value: "rating_desc" }
];

function ExplorePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Zustand Store
  const {
    keyword,
    categories,
    minPrice,
    maxPrice,
    rating,
    distance,
    sort,
    setKeyword,
    setCategories,
    toggleCategory,
    setPriceRange,
    setRating,
    setDistance,
    setSort,
    resetFilters,
    setFilters
  } = useExploreFilterStore();

  // Local Form / UI States
  const [keywordInput, setKeywordInput] = useState(keyword);
  const [localMinPrice, setLocalMinPrice] = useState<string>("");
  const [localMaxPrice, setLocalMaxPrice] = useState<string>("");
  const [localCategories, setLocalCategories] = useState<string[]>([]);
  const [localRating, setLocalRating] = useState<number | null>(null);
  const [localDistance, setLocalDistance] = useState<number | null>(null);

  // Mobile Bottom Sheet state
  const [isMobileSheetOpen, setIsMobileSheetOpen] = useState(false);

  // User location coordinates for distance filters
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  // Request browser Geolocation
  const requestLocation = (callback?: (lat: number, lng: number) => void) => {
    if (!navigator.geolocation) {
      setGeoError("Trình duyệt không hỗ trợ định vị");
      return;
    }
    setGeoLoading(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        };
        setUserLocation(coords);
        setGeoLoading(false);
        if (callback) {
          callback(coords.latitude, coords.longitude);
        }
      },
      (error) => {
        console.error("Lỗi định vị:", error);
        setGeoError("Không thể lấy vị trí. Vui lòng cho phép quyền truy cập vị trí.");
        setGeoLoading(false);
      },
      { enableHighAccuracy: true, timeout: 5000 }
    );
  };

  // 1. Sync from URL to Zustand store (on mount or browser navigation)
  useEffect(() => {
    const keywordVal = searchParams.get("keyword") || "";
    const categoriesVal = searchParams.get("categories") ? searchParams.get("categories")!.split(",") : [];
    const minPriceVal = searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : null;
    const maxPriceVal = searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : null;
    const ratingVal = searchParams.get("rating") ? Number(searchParams.get("rating")) : null;
    const distanceVal = searchParams.get("distance") ? Number(searchParams.get("distance")) : null;
    const sortVal = searchParams.get("sort") || "relevant";

    setFilters({
      keyword: keywordVal,
      categories: categoriesVal,
      minPrice: minPriceVal,
      maxPrice: maxPriceVal,
      rating: ratingVal,
      distance: distanceVal,
      sort: sortVal
    });

    // Populate local states
    setKeywordInput(keywordVal);
    setLocalMinPrice(minPriceVal !== null ? String(minPriceVal) : "");
    setLocalMaxPrice(maxPriceVal !== null ? String(maxPriceVal) : "");
    setLocalCategories(categoriesVal);
    setLocalRating(ratingVal);
    setLocalDistance(distanceVal);

    // Read coordinates from URL if they exist
    const lat = searchParams.get("latitude");
    const lng = searchParams.get("longitude");
    if (lat && lng) {
      setUserLocation({ latitude: Number(lat), longitude: Number(lng) });
    }
  }, [searchParams, setFilters]);

  // 2. Debounce search keyword updates (500ms)
  useEffect(() => {
    const handler = setTimeout(() => {
      const store = useExploreFilterStore.getState();
      if (keywordInput !== store.keyword) {
        setKeyword(keywordInput);
        applyFiltersToUrl({ keyword: keywordInput });
      }
    }, 500);

    return () => clearTimeout(handler);
  }, [keywordInput]);

  // Sync keyword input if changed from elsewhere (e.g. Reset)
  useEffect(() => {
    setKeywordInput(keyword);
  }, [keyword]);

  // Fetch Categories data (react-query)
  const { data: categoriesList = [], isLoading: categoriesLoading } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
    staleTime: 10 * 60 * 1000 // Cache categories for 10 minutes
  });

  // Extract URL parameters for Query key
  const queryMinPrice = searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined;
  const queryMaxPrice = searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined;
  const queryCategories = searchParams.get("categories") || undefined;
  const queryRating = searchParams.get("rating") ? Number(searchParams.get("rating")) : undefined;
  const queryDistance = searchParams.get("distance") ? Number(searchParams.get("distance")) : undefined;
  const queryLat = searchParams.get("latitude") ? Number(searchParams.get("latitude")) : undefined;
  const queryLng = searchParams.get("longitude") ? Number(searchParams.get("longitude")) : undefined;
  const querySort = searchParams.get("sort") || undefined;
  const queryKeyword = searchParams.get("keyword") || undefined;
  const queryPage = searchParams.get("page") ? Number(searchParams.get("page")) : 0;

  // Fetch Products data (react-query)
  const {
    data: productsData,
    isLoading: productsLoading,
    isError,
    refetch
  } = useQuery({
    queryKey: [
      "products-search",
      queryKeyword,
      queryCategories,
      queryMinPrice,
      queryMaxPrice,
      queryRating,
      queryDistance,
      queryLat,
      queryLng,
      querySort,
      queryPage
    ],
    queryFn: () =>
      searchProducts({
        keyword: queryKeyword,
        categoryIds: queryCategories,
        minPrice: queryMinPrice,
        maxPrice: queryMaxPrice,
        rating: queryRating,
        distance: queryDistance,
        latitude: queryLat,
        longitude: queryLng,
        sort: querySort,
        page: queryPage,
        size: 12
      }),
    placeholderData: (previousData) => previousData
  });

  // Update URL function (triggers React Query refetch automatically)
  const applyFiltersToUrl = (updatedValues: Partial<ExploreFilters> & { page?: number; latitude?: number; longitude?: number } = {}) => {
    const store = useExploreFilterStore.getState();

    const filters = {
      keyword: updatedValues.keyword !== undefined ? updatedValues.keyword : store.keyword,
      categories: updatedValues.categories !== undefined ? updatedValues.categories : store.categories,
      minPrice: updatedValues.minPrice !== undefined ? updatedValues.minPrice : store.minPrice,
      maxPrice: updatedValues.maxPrice !== undefined ? updatedValues.maxPrice : store.maxPrice,
      rating: updatedValues.rating !== undefined ? updatedValues.rating : store.rating,
      distance: updatedValues.distance !== undefined ? updatedValues.distance : store.distance,
      sort: updatedValues.sort !== undefined ? updatedValues.sort : store.sort
    };

    const params = new URLSearchParams();
    if (filters.keyword) params.set("keyword", filters.keyword);
    if (filters.categories.length > 0) params.set("categories", filters.categories.join(","));
    if (filters.minPrice !== null) params.set("minPrice", String(filters.minPrice));
    if (filters.maxPrice !== null) params.set("maxPrice", String(filters.maxPrice));
    if (filters.rating !== null) params.set("rating", String(filters.rating));

    const selectedDistance = filters.distance;
    if (selectedDistance !== null) {
      params.set("distance", String(selectedDistance));
      // Use location either passed directly or from state
      const lat = updatedValues.latitude || userLocation?.latitude;
      const lng = updatedValues.longitude || userLocation?.longitude;
      if (lat && lng) {
        params.set("latitude", String(lat));
        params.set("longitude", String(lng));
      }
    }

    if (filters.sort && filters.sort !== "relevant") {
      params.set("sort", filters.sort);
    }

    const pageNum = updatedValues.page !== undefined ? updatedValues.page : 0;
    if (pageNum > 0) {
      params.set("page", String(pageNum));
    }

    router.push(`${ROUTES.explore}?${params.toString()}`);
  };

  // Form submit (Apply button)
  const handleApplyFilters = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    // Validation rules
    const minVal = localMinPrice ? Number(localMinPrice) : null;
    const maxVal = localMaxPrice ? Number(localMaxPrice) : null;
    if (minVal !== null && maxVal !== null && minVal > maxVal) {
      alert("Giá trị nhỏ nhất không thể lớn hơn giá trị lớn nhất!");
      return;
    }

    // Set Zustand store
    setPriceRange(minVal, maxVal);
    setCategories(localCategories);
    setRating(localRating);
    setDistance(localDistance);

    // Update URL & trigger query
    applyFiltersToUrl({
      minPrice: minVal,
      categories: localCategories,
      maxPrice: maxVal,
      rating: localRating,
      distance: localDistance,
      page: 0
    });

    setIsMobileSheetOpen(false);
  };

  // Clear filters completely
  const handleResetFilters = () => {
    resetFilters();
    setKeywordInput("");
    setLocalMinPrice("");
    setLocalMaxPrice("");
    setLocalCategories([]);
    setLocalRating(null);
    setLocalDistance(null);
    router.push(ROUTES.explore);
    setIsMobileSheetOpen(false);
  };

  // Handle Quick Price Presets
  const selectPricePreset = (val: number) => {
    setLocalMaxPrice(String(val));
    setLocalMinPrice("0");
    setPriceRange(0, val);
    applyFiltersToUrl({ minPrice: 0, maxPrice: val, page: 0 });
  };

  // Toggle Category
  const handleLocalToggleCategory = (catId: string) => {
    setLocalCategories((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    );
  };

  // Handle distance change, trigger location request if needed
  const handleDistanceChange = (dist: number | null) => {
    setLocalDistance(dist);
    if (dist !== null && !userLocation) {
      requestLocation((lat, lng) => {
        // Automatically sync to URL once coordinates are fetched
        setDistance(dist);
        applyFiltersToUrl({ distance: dist, latitude: lat, longitude: lng, page: 0 });
      });
    } else {
      setDistance(dist);
      applyFiltersToUrl({ distance: dist, page: 0 });
    }
  };

  // Handle pagination changes
  const handlePageChange = (newPage: number) => {
    applyFiltersToUrl({ page: newPage });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Formatted currency preview helper
  const formatCurrency = (val: string) => {
    const num = Number(val);
    if (isNaN(num) || !val) return "";
    return num.toLocaleString("vi-VN") + " VND";
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      
      {/* Search Header Banner */}
      <div className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-600 to-violet-700 px-8 py-10 text-white shadow-xl">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -left-10 -bottom-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        <div className="relative z-10 max-w-2xl space-y-2">
          <h1 className="text-3xl font-black tracking-tight sm:text-4xl">Tìm Kiếm Thiết Bị Thuê</h1>
          <p className="text-sm font-medium text-white/80">
            Khám phá hàng nghìn mặt hàng công nghệ, dã ngoại, phương tiện cao cấp xung quanh bạn.
          </p>
        </div>
      </div>

      {/* Search Input Bar & Sort Selector */}
      <div className="mb-6 flex flex-col items-center justify-between gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm md:flex-row">
        {/* Debounced search */}
        <div className="relative w-full md:max-w-md">
          <span className="absolute inset-y-0 left-3.5 flex items-center text-gray-400">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          <input
            type="text"
            value={keywordInput}
            onChange={(e) => setKeywordInput(e.target.value)}
            placeholder="Bạn cần thuê gì hôm nay? (Ví dụ: camera, gopro, lều...)"
            className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm font-medium text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
          />
        </div>

        {/* Found count and Sorting */}
        <div className="flex w-full items-center justify-between gap-4 md:w-auto">
          <div className="text-sm font-semibold text-gray-500">
            {productsLoading ? (
              <span className="inline-block h-4 w-28 animate-pulse rounded bg-gray-200" />
            ) : (
              `Tìm thấy ${productsData?.totalItems || 0} kết quả`
            )}
          </div>
          <div className="flex items-center gap-2">
            <label className="hidden text-xs font-bold text-gray-400 uppercase tracking-wider sm:block">Sắp xếp</label>
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                applyFiltersToUrl({ sort: e.target.value, page: 0 });
              }}
              className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-700 outline-none transition focus:border-blue-600"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-8 lg:flex-row">
        
        {/* Left Side Filter Panel (Desktop Only) */}
        <aside className="hidden w-72 shrink-0 lg:block">
          <form
            onSubmit={handleApplyFilters}
            className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-6"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <h2 className="text-base font-bold text-gray-900">Bộ lọc tìm kiếm</h2>
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:underline"
              >
                Xóa tất cả
              </button>
            </div>

            {/* Categories (Multi-select) */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Danh mục</label>
              {categoriesLoading ? (
                <div className="space-y-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-4 w-3/4 animate-pulse rounded bg-gray-100" />
                  ))}
                </div>
              ) : (
                <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
                  {categoriesList.map((cat) => (
                    <label key={cat.id} className="flex cursor-pointer items-center gap-2.5 text-sm text-gray-600 hover:text-gray-900">
                      <input
                        type="checkbox"
                        checked={localCategories.includes(cat.id)}
                        onChange={() => handleLocalToggleCategory(cat.id)}
                        className="h-4.5 w-4.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="font-medium">
                        {cat.name} <span className="text-xs text-gray-400">({cat.productCount || 0})</span>
                      </span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Price Range Slider / Inputs */}
            <div className="space-y-3 border-t border-gray-50 pt-4">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Giá thuê / ngày (VND)</label>
              <div className="flex items-center gap-2">
                <div className="w-1/2">
                  <input
                    type="number"
                    value={localMinPrice}
                    onChange={(e) => setLocalMinPrice(e.target.value)}
                    placeholder="Min"
                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-semibold outline-none focus:border-blue-600 focus:bg-white"
                  />
                  <div className="mt-1 h-3 text-[9px] font-bold text-blue-500 line-clamp-1">{formatCurrency(localMinPrice)}</div>
                </div>
                <span className="text-gray-400 text-xs font-bold">-</span>
                <div className="w-1/2">
                  <input
                    type="number"
                    value={localMaxPrice}
                    onChange={(e) => setLocalMaxPrice(e.target.value)}
                    placeholder="Max"
                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-semibold outline-none focus:border-blue-600 focus:bg-white"
                  />
                  <div className="mt-1 h-3 text-[9px] font-bold text-blue-500 line-clamp-1">{formatCurrency(localMaxPrice)}</div>
                </div>
              </div>

              {/* Price presets */}
              <div className="flex flex-wrap gap-1.5 pt-2">
                {PRICE_PRESETS.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => selectPricePreset(preset.value)}
                    className="rounded-md border border-gray-100 bg-gray-50 px-2 py-1 text-[10px] font-bold text-gray-500 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 transition"
                  >
                    &lt; {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Rating Filter (Single Select) */}
            <div className="space-y-3 border-t border-gray-50 pt-4">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Đánh giá sao</label>
              <div className="space-y-2">
                {RATING_OPTIONS.map((opt) => (
                  <label key={opt.label} className="flex cursor-pointer items-center gap-2.5 text-sm text-gray-600 hover:text-gray-900">
                    <input
                      type="radio"
                      name="ratingFilter"
                      checked={localRating === opt.value}
                      onChange={() => setLocalRating(opt.value)}
                      className="h-4.5 w-4.5 border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="font-medium">{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Distance Filter (Requires Location) */}
            <div className="space-y-3 border-t border-gray-50 pt-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Khoảng cách</label>
                {userLocation ? (
                  <span className="text-[10px] font-bold text-emerald-500 flex items-center gap-0.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
                    Đã định vị
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => requestLocation()}
                    className="text-[10px] font-bold text-blue-600 hover:underline"
                    disabled={geoLoading}
                  >
                    {geoLoading ? "Đang định vị..." : "Lấy vị trí"}
                  </button>
                )}
              </div>

              {geoError && <div className="text-[10px] font-bold text-rose-500 leading-tight">{geoError}</div>}

              <div className="space-y-2">
                {DISTANCE_OPTIONS.map((opt) => (
                  <label key={opt.label} className="flex cursor-pointer items-center gap-2.5 text-sm text-gray-600 hover:text-gray-900">
                    <input
                      type="radio"
                      name="distanceFilter"
                      checked={localDistance === opt.value}
                      onChange={() => handleDistanceChange(opt.value)}
                      className="h-4.5 w-4.5 border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="font-medium">{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 shadow-md shadow-blue-500/10 active:scale-95"
            >
              Áp dụng bộ lọc
            </button>
          </form>
        </aside>

        {/* Product Grid Area */}
        <main className="w-full flex-1 space-y-6">
          {productsLoading ? (
            /* Skeleton Loading Grid */
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="animate-pulse space-y-4 rounded-2xl bg-white p-4 shadow-sm border border-gray-100">
                  <div className="h-44 rounded-xl bg-gray-200" />
                  <div className="space-y-2">
                    <div className="h-4 w-2/3 rounded bg-gray-200" />
                    <div className="h-4 w-1/3 rounded bg-gray-200" />
                    <div className="h-3 w-1/2 rounded bg-gray-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : isError ? (
            /* Error State */
            <div className="rounded-2xl border border-rose-100 bg-rose-50/50 py-16 text-center space-y-4 px-6">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-gray-900">Đã xảy ra lỗi hệ thống</h3>
                <p className="text-xs text-gray-500">Chúng tôi không thể tải danh sách sản phẩm lúc này. Vui lòng thử lại.</p>
              </div>
              <button
                onClick={() => refetch()}
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Tải lại trang
              </button>
            </div>
          ) : productsData?.items && productsData.items.length > 0 ? (
            /* Product Cards List */
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {productsData.items.map((prod) => (
                  <Link
                    key={prod.id}
                    href={`/product/${prod.id}`}
                    className="group flex flex-col justify-between rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div>
                      {/* Image container */}
                      <div className="relative h-44 overflow-hidden rounded-xl bg-gray-50">
                        <img
                          src={prod.coverImageUrl ? (prod.coverImageUrl.startsWith("http") ? prod.coverImageUrl : `${process.env.NEXT_PUBLIC_API_BASE_URL?.replace("/api", "") ?? "http://localhost:8081"}${prod.coverImageUrl}`) : "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=400&q=80"}
                          alt={prod.name}
                          className="h-full w-full object-cover transition-all duration-300 group-hover:scale-105"
                        />
                        <span className="absolute top-2.5 left-3 rounded-full bg-emerald-500 px-2 py-0.5 text-[9px] font-bold text-white uppercase tracking-wider">
                          Đã duyệt
                        </span>
                        {prod.averageRating && prod.averageRating > 0 ? (
                          <span className="absolute top-2.5 right-3 flex items-center gap-0.5 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-bold text-yellow-400">
                            ★ {prod.averageRating.toFixed(1)}
                          </span>
                        ) : null}
                      </div>

                      {/* Content */}
                      <div className="mt-4 space-y-1.5">
                        <div className="flex items-center justify-between text-[10px] font-bold text-gray-400 uppercase tracking-wide">
                          <span>{prod.category.name}</span>
                          <span className="line-clamp-1 max-w-[120px] text-right">{prod.address}</span>
                        </div>
                        <h3 className="line-clamp-2 text-sm font-bold text-gray-900 group-hover:text-blue-600 transition">
                          {prod.name}
                        </h3>
                      </div>
                    </div>

                    {/* Footer / Price */}
                    <div className="flex items-center justify-between border-t border-gray-50 pt-3 mt-4">
                      <span className="text-[10px] text-gray-400 font-bold">
                        Bởi: <span className="text-gray-600">{prod.ownerName}</span>
                      </span>
                      <div className="text-sm font-black text-blue-600">
                        {prod.pricePerDay.toLocaleString("vi-VN")}đ/ngày
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Server-Side Pagination */}
              {productsData.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-6">
                  <button
                    disabled={productsData.page === 0}
                    onClick={() => handlePageChange(productsData.page - 1)}
                    className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                  >
                    Trước
                  </button>
                  <span className="text-xs font-bold text-gray-600">
                    Trang {productsData.page + 1} / {productsData.totalPages}
                  </span>
                  <button
                    disabled={productsData.page >= productsData.totalPages - 1}
                    onClick={() => handlePageChange(productsData.page + 1)}
                    className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                  >
                    Sau
                  </button>
                </div>
              )}
            </>
          ) : (
            /* Empty State */
            <div className="rounded-2xl border border-dashed border-gray-200 bg-white py-24 text-center space-y-4 px-6">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-50 text-gray-400">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-gray-900">Không có thiết bị phù hợp</h3>
                <p className="text-xs text-gray-500">Chúng tôi không tìm thấy kết quả khớp với bộ lọc của bạn. Hãy thử thay đổi bộ lọc.</p>
              </div>
              <button
                onClick={handleResetFilters}
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Xóa bộ lọc
              </button>
            </div>
          )}
        </main>

      </div>

      {/* Floating Filter Button (Mobile only) */}
      <div className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2 lg:hidden">
        <button
          onClick={() => setIsMobileSheetOpen(true)}
          className="flex items-center gap-2 rounded-full bg-blue-600 px-6 py-3 font-bold text-white shadow-xl shadow-blue-500/30 hover:bg-blue-700 active:scale-95 transition"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
          </svg>
          Bộ lọc & Sắp xếp
        </button>
      </div>

      {/* Mobile Bottom Sheet Drawer */}
      {isMobileSheetOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden lg:hidden">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/40 transition-opacity" onClick={() => setIsMobileSheetOpen(false)} />

          <div className="absolute inset-y-0 right-0 flex max-w-full pl-10">
            <div className="w-screen max-w-md transform bg-white p-6 shadow-2xl flex flex-col justify-between">
              
              {/* Sheet Header */}
              <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                <h2 className="text-lg font-bold text-gray-900">Bộ lọc tìm kiếm</h2>
                <button
                  onClick={() => setIsMobileSheetOpen(false)}
                  className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
                >
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Sheet Content */}
              <div className="flex-1 overflow-y-auto py-6 space-y-6">
                
                {/* Categories */}
                <div className="space-y-3">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Danh mục</label>
                  <div className="space-y-2">
                    {categoriesList.map((cat) => (
                      <label key={cat.id} className="flex cursor-pointer items-center gap-2.5 text-sm text-gray-600">
                        <input
                          type="checkbox"
                          checked={localCategories.includes(cat.id)}
                          onChange={() => handleLocalToggleCategory(cat.id)}
                          className="h-4.5 w-4.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="font-medium">
                          {cat.name} <span className="text-xs text-gray-400">({cat.productCount || 0})</span>
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Price range */}
                <div className="space-y-3 border-t border-gray-50 pt-4">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Khoảng giá (VND)</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={localMinPrice}
                      onChange={(e) => setLocalMinPrice(e.target.value)}
                      placeholder="Min"
                      className="w-1/2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-semibold outline-none focus:border-blue-600 focus:bg-white"
                    />
                    <span className="text-gray-400 text-xs font-bold">-</span>
                    <input
                      type="number"
                      value={localMaxPrice}
                      onChange={(e) => setLocalMaxPrice(e.target.value)}
                      placeholder="Max"
                      className="w-1/2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-semibold outline-none focus:border-blue-600 focus:bg-white"
                    />
                  </div>
                </div>

                {/* Rating */}
                <div className="space-y-3 border-t border-gray-50 pt-4">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Đánh giá sao</label>
                  <div className="space-y-2">
                    {RATING_OPTIONS.map((opt) => (
                      <label key={opt.label} className="flex cursor-pointer items-center gap-2.5 text-sm text-gray-600">
                        <input
                          type="radio"
                          name="mobileRatingFilter"
                          checked={localRating === opt.value}
                          onChange={() => setLocalRating(opt.value)}
                          className="h-4.5 w-4.5 border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="font-medium">{opt.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Distance */}
                <div className="space-y-3 border-t border-gray-50 pt-4">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Khoảng cách</label>
                    {userLocation ? (
                      <span className="text-[10px] font-bold text-emerald-500">Đã định vị</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => requestLocation()}
                        className="text-[10px] font-bold text-blue-600"
                        disabled={geoLoading}
                      >
                        {geoLoading ? "Đang định vị..." : "Lấy vị trí"}
                      </button>
                    )}
                  </div>
                  <div className="space-y-2">
                    {DISTANCE_OPTIONS.map((opt) => (
                      <label key={opt.label} className="flex cursor-pointer items-center gap-2.5 text-sm text-gray-600">
                        <input
                          type="radio"
                          name="mobileDistanceFilter"
                          checked={localDistance === opt.value}
                          onChange={() => handleDistanceChange(opt.value)}
                          className="h-4.5 w-4.5 border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="font-medium">{opt.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

              </div>

              {/* Sheet Footer */}
              <div className="border-t border-gray-100 pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="w-1/3 rounded-xl border border-gray-200 py-3 font-semibold text-gray-600 hover:bg-gray-50 active:scale-95 transition"
                >
                  Xóa hết
                </button>
                <button
                  type="button"
                  onClick={handleApplyFilters}
                  className="w-2/3 rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 active:scale-95 transition shadow-md shadow-blue-500/10"
                >
                  Áp dụng
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-violet-600 border-t-transparent" />
      </div>
    }>
      <ExplorePageContent />
    </Suspense>
  );
}

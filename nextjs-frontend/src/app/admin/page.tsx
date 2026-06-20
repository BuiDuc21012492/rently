"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuthStore } from "@/store/auth.store";
import { ROUTES } from "@/constants/routes.constant";

export default function AdminPage() {
  const router = useRouter();
  const { user } = useAuthStore();

  useEffect(() => {
    if (!user || user.role !== "ADMIN") {
      router.push(ROUTES.home);
    }
  }, [user, router]);

  if (!user || user.role !== "ADMIN") return null;

  return (
    <div className="mx-auto max-w-5xl px-6 py-10 space-y-8">
      {/* Top Bar with Navigation Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm transition-all hover:bg-gray-50 hover:text-gray-900 active:scale-95"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Quay lại
          </button>
          <Link
            href={ROUTES.home}
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm transition-all hover:bg-gray-50 hover:text-gray-900 active:scale-95"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            Trang chủ
          </Link>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-violet-600 bg-violet-50 px-3 py-1.5 rounded-full border border-violet-100">
          <span className="h-2 w-2 rounded-full bg-violet-600 animate-pulse"></span>
          Bảng Điều Khiển Admin
        </div>
      </div>

      {/* Main Title Section */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 p-8 text-white shadow-md">
        <div className="absolute right-0 top-0 -mr-16 -mt-16 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl"></div>
        <div className="absolute left-1/3 bottom-0 -mb-16 h-48 w-48 rounded-full bg-violet-500/10 blur-2xl"></div>
        
        <div className="relative space-y-2">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-indigo-100 to-violet-200 bg-clip-text text-transparent">
            Quản Trị Hệ Thống
          </h1>
          <p className="text-sm text-indigo-200 max-w-xl font-medium leading-relaxed">
            Chào mừng bạn đến với trang quản trị tối cao của Rently. Duyệt các sản phẩm mới đăng, quản lý thành viên, kiểm duyệt nội dung và theo dõi hiệu suất hệ thống.
          </p>
        </div>
      </div>

      {/* Quick Statistics Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm space-y-1">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Tổng sản phẩm</p>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-gray-900">1,280</span>
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">+12%</span>
          </div>
        </div>
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm space-y-1">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Tổng thành viên</p>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-gray-900">456</span>
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">+8%</span>
          </div>
        </div>
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm space-y-1">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Trạng thái hệ thống</p>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-emerald-600">Ổn định</span>
            <span className="text-xs font-semibold text-violet-600 bg-violet-50 px-1.5 py-0.5 rounded">100%</span>
          </div>
        </div>
      </div>

      {/* Main Action Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Moderate Products Card */}
        <Link
          href={ROUTES.adminProducts}
          className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-8 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-violet-500 hover:shadow-lg hover:shadow-violet-500/5 flex flex-col justify-between min-h-[200px]"
        >
          <div className="space-y-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600 font-extrabold text-2xl border border-violet-100 group-hover:scale-110 group-hover:bg-violet-600 group-hover:text-white transition duration-300">
              📦
            </div>
            <div className="space-y-1.5">
              <h2 className="text-lg font-bold text-gray-900 group-hover:text-violet-600 transition duration-300">
                Duyệt sản phẩm
              </h2>
              <p className="text-sm text-gray-500 leading-relaxed font-medium">
                Xem danh sách sản phẩm chờ duyệt, phê duyệt hoặc từ chối sản phẩm đăng mới.
              </p>
            </div>
          </div>
          <div className="pt-4 flex items-center text-xs font-bold text-violet-600 gap-1.5 group-hover:text-violet-700 transition">
            <span>Quản lý sản phẩm</span>
            <span className="group-hover:translate-x-1 transition duration-200">→</span>
          </div>
        </Link>

        {/* Manage Users Card */}
        <Link
          href={ROUTES.adminUsers}
          className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-8 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-500 hover:shadow-lg hover:shadow-indigo-500/5 flex flex-col justify-between min-h-[200px]"
        >
          <div className="space-y-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 font-extrabold text-2xl border border-indigo-100 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white transition duration-300">
              👤
            </div>
            <div className="space-y-1.5">
              <h2 className="text-lg font-bold text-gray-900 group-hover:text-indigo-600 transition duration-300">
                Quản lý người dùng
              </h2>
              <p className="text-sm text-gray-500 leading-relaxed font-medium">
                Xem danh sách thành viên đăng ký, khóa hoặc mở khóa tài khoản người dùng.
              </p>
            </div>
          </div>
          <div className="pt-4 flex items-center text-xs font-bold text-indigo-600 gap-1.5 group-hover:text-indigo-700 transition">
            <span>Quản lý người dùng</span>
            <span className="group-hover:translate-x-1 transition duration-200">→</span>
          </div>
        </Link>

        {/* Manage Disputes Card */}
        <Link
          href="/admin/disputes"
          className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-8 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-rose-500 hover:shadow-lg hover:shadow-rose-500/5 flex flex-col justify-between min-h-[200px]"
        >
          <div className="space-y-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600 font-extrabold text-2xl border border-rose-100 group-hover:scale-110 group-hover:bg-rose-600 group-hover:text-white transition duration-300">
              ⚖️
            </div>
            <div className="space-y-1.5">
              <h2 className="text-lg font-bold text-gray-900 group-hover:text-rose-600 transition duration-300">
                Giải quyết tranh chấp
              </h2>
              <p className="text-sm text-gray-500 leading-relaxed font-medium">
                Xem và giải quyết các đơn hàng bị khiếu nại khấu hao giữa Khách thuê và Chủ nhà.
              </p>
            </div>
          </div>
          <div className="pt-4 flex items-center text-xs font-bold text-rose-600 gap-1.5 group-hover:text-rose-700 transition">
            <span>Giải quyết tranh chấp</span>
            <span className="group-hover:translate-x-1 transition duration-200">→</span>
          </div>
        </Link>
      </div>
    </div>
  );
}

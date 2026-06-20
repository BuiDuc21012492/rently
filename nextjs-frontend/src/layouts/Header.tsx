"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuthStore } from "@/store/auth.store";
import { ROUTES } from "@/constants/routes.constant";

export function Header() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [keyword, setKeyword] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (keyword.trim()) {
      router.push(`${ROUTES.explore}?keyword=${encodeURIComponent(keyword.trim())}`);
    } else {
      router.push(ROUTES.explore);
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/80 backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">
        {/* Logo */}
        <Link href={ROUTES.home} className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-extrabold text-lg shadow-sm shadow-blue-500/20">
            S
          </div>
          <span className="text-2xl font-black tracking-tight bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-700 bg-clip-text text-transparent">
            Rently
          </span>
        </Link>

        {/* Center Pill Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="hidden md:flex items-center gap-3 rounded-full border border-gray-200 bg-gray-50 px-4 py-1.5 shadow-sm hover:shadow-md transition duration-200"
        >
          <button
            type="button"
            className="text-xs font-semibold text-gray-700 hover:text-blue-600 border-r border-gray-200 pr-3 cursor-default"
          >
            Vị trí hiện tại
          </button>
          <button
            type="button"
            className="text-xs font-semibold text-gray-700 hover:text-blue-600 border-r border-gray-200 pr-3 cursor-default"
          >
            Bất kỳ lúc nào
          </button>
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              placeholder="flycam"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="bg-transparent text-xs outline-none text-gray-800 placeholder-gray-400 w-28 focus:w-36 transition-all duration-200"
            />
            <button type="submit" className="text-gray-400 hover:text-blue-600 transition">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2.5}
                stroke="currentColor"
                className="w-3.5 h-3.5"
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

        {/* Right Menu */}
        <div className="flex items-center gap-6">
          <Link href={ROUTES.explore} className="text-sm font-semibold text-gray-700 hover:text-blue-600 transition">
            Khám phá
          </Link>
          
          {user ? (
            <Link
              href={ROUTES.createProduct}
              className="text-sm font-semibold text-blue-600 hover:text-blue-700 transition"
            >
              Cho thuê
            </Link>
          ) : (
            <Link
              href={ROUTES.login}
              className="text-sm font-semibold text-gray-700 hover:text-blue-600 transition"
            >
              Cho thuê
            </Link>
          )}

          {/* Cart / Briefcase Icon */}
          <Link
            href={ROUTES.cart}
            className="text-gray-500 hover:text-blue-600 transition relative p-1"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.8}
              stroke="currentColor"
              className="w-5.5 h-5.5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5m-9-6h.008v.008H12v-.008ZM12 15h.008v.008H12V15Zm0 2.25h.008v.008H12v-.008ZM9.75 15h.008v.008H9.75V15Zm0 2.25h.008v.008H9.75v-.008ZM7.5 15h.008v.008H7.5V15Zm0 2.25h.008v.008H7.5v-.008Zm6.75-4.5h.008v.008h-.008v-.008Zm0 2.25h.008v.008h-.008V15Zm0 2.25h.008v.008h-.008v-.008Zm2.25-4.5h.008v.008H16.5v-.008Zm0 2.25h.008v.008H16.5V15Z"
              />
            </svg>
          </Link>

          {/* User Profile / Login Button */}
          {user ? (
            <div className="relative">
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center gap-2 focus:outline-none"
              >
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="h-8 w-8 rounded-full object-cover border border-gray-200"
                  />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-700 font-bold text-sm">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="hidden lg:inline text-sm font-semibold text-gray-700">
                  {user.name}
                </span>
              </button>

              {showDropdown && (
                <div className="absolute right-0 mt-2 w-48 rounded-xl bg-white p-2 shadow-lg ring-1 ring-black/5 animate-in fade-in slide-in-from-top-2 duration-150">
                  <Link
                    href={ROUTES.profile}
                    className="block rounded-lg px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 font-medium"
                    onClick={() => setShowDropdown(false)}
                  >
                    Trang cá nhân
                  </Link>
                  {user.role === "ADMIN" && (
                    <Link
                      href={ROUTES.admin}
                      className="block rounded-lg px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 font-medium"
                      onClick={() => setShowDropdown(false)}
                    >
                      Trang quản trị
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      logout();
                      setShowDropdown(false);
                      router.push(ROUTES.home);
                    }}
                    className="w-full text-left rounded-lg px-4 py-2 text-sm text-red-600 hover:bg-red-50 font-medium"
                  >
                    Đăng xuất
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href={ROUTES.login}
              className="rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 shadow-sm shadow-blue-500/10"
            >
              Đăng nhập
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}

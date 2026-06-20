"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, type RegisterFormValues } from "@/schemas/auth.schema";
import { register as registerService } from "@/services/auth.service";
import { useAuthStore } from "@/store/auth.store";
import { ROUTES } from "@/constants/routes.constant";

export default function RegisterPage() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: ""
    }
  });

  const onSubmit = async (data: RegisterFormValues) => {
    setError(null);
    setLoading(true);
    try {
      const authResponse = await registerService(data);
      setAuth(authResponse);
      router.push(ROUTES.home);
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.message ||
          "Đăng ký thất bại. Email có thể đã tồn tại hoặc thông tin không hợp lệ."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Left Banner */}
      <div className="hidden w-1/2 flex-col justify-between bg-gradient-to-tr from-blue-700 via-indigo-700 to-violet-800 p-12 text-white lg:flex">
        <div>
          <Link href={ROUTES.home} className="text-3xl font-extrabold tracking-tight">
            Rently
          </Link>
        </div>
        <div className="space-y-6">
          <h1 className="text-5xl font-extrabold leading-tight">
            Cho Thuê Và Mượn Đồ Dễ Dàng
          </h1>
          <p className="text-lg text-blue-100">
            Nền tảng chia sẻ và cho thuê đồ dùng thông minh xung quanh bạn. Tiết kiệm chi phí, tối ưu hóa tài nguyên.
          </p>
          <div className="space-y-4 pt-4">
            <div className="flex items-center gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-500/30 text-emerald-400">✓</span>
              <span>Đăng sản phẩm cho thuê chỉ trong 2 phút</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-500/30 text-emerald-400">✓</span>
              <span>Tìm kiếm & đặt thuê nhanh chóng, tiện lợi</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-500/30 text-emerald-400">✓</span>
              <span>Giao dịch an toàn, đánh giá minh bạch</span>
            </div>
          </div>
        </div>
        <div className="text-sm text-blue-200">
          © {new Date().getFullYear()} Rently. All rights reserved.
        </div>
      </div>

      {/* Right Form */}
      <div className="flex w-full items-center justify-center bg-gray-50 px-6 py-12 lg:w-1/2">
        <div className="w-full max-w-md space-y-8 rounded-2xl bg-white p-8 shadow-sm">
          <div className="space-y-2 text-center lg:text-left">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900">Đăng ký tài khoản</h2>
            <p className="text-sm text-gray-500">
              Trở thành thành viên của cộng đồng chia sẻ Rently
            </p>
          </div>

          {error && (
            <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
              {error}
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">Họ và tên</label>
              <input
                type="text"
                placeholder="Nguyễn Văn A"
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none transition focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                {...register("name")}
              />
              {errors.name && (
                <p className="text-xs text-red-500">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">Email</label>
              <input
                type="email"
                placeholder="username@example.com"
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none transition focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-xs text-red-500">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">Số điện thoại</label>
              <input
                type="text"
                placeholder="0901234567"
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none transition focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                {...register("phone")}
              />
              {errors.phone && (
                <p className="text-xs text-red-500">{errors.phone.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">Mật khẩu</label>
              <input
                type="password"
                placeholder="••••••••"
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none transition focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                {...register("password")}
              />
              {errors.password && (
                <p className="text-xs text-red-500">
                  Mật khẩu cần ít nhất 8 ký tự, gồm cả chữ và số.
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:bg-blue-300"
            >
              {loading ? "Đang xử lý..." : "Đăng ký"}
            </button>
          </form>

          <p className="text-center text-sm text-gray-600">
            Đã có tài khoản?{" "}
            <Link href={ROUTES.login} className="font-semibold text-blue-600 hover:underline">
              Đăng nhập ngay
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

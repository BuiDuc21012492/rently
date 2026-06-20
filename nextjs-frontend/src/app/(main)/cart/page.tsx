"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCartStore } from "@/store/cart.store";
import { createRental } from "@/services/rental.service";
import { useAuthStore } from "@/store/auth.store";
import { ROUTES } from "@/constants/routes.constant";

export default function CartPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { cartItems, removeFromCart, clearCart } = useCartStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Helper to calculate days for a cart item
  const calculateDays = (startStr: string, endStr: string) => {
    const start = new Date(startStr);
    const end = new Date(endStr);
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end < start) return 0;
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  // Helper to calculate item total price
  const calculateItemTotal = (item: any) => {
    const days = calculateDays(item.startDate, item.endDate);
    return days * item.pricePerDay;
  };

  // Grand total
  const grandTotal = cartItems.reduce((acc, item) => acc + calculateItemTotal(item), 0);

  const handleCheckout = async () => {
    if (!user) {
      router.push(ROUTES.login);
      return;
    }

    if (cartItems.length === 0) return;

    setError(null);
    setLoading(true);

    try {
      // Create rentals sequentially for all cart items
      for (const item of cartItems) {
        await createRental({
          productId: item.productId,
          startDate: item.startDate,
          endDate: item.endDate
        });
      }
      setSuccess(true);
      clearCart();
      setTimeout(() => {
        router.push(ROUTES.profile);
      }, 2000);
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.message ||
          "Có lỗi xảy ra khi xử lý đơn thuê. Một số sản phẩm có thể đã bị trùng lịch đặt."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="text-3xl font-black text-gray-900 mb-8">Giỏ hàng thuê đồ</h1>

      {success && (
        <div className="mb-6 rounded-xl bg-emerald-50 border border-emerald-100 p-4 text-sm text-emerald-700 font-bold text-center animate-pulse">
          Đặt thuê thành công cho tất cả các mặt hàng! Đang chuyển hướng về trang cá nhân của bạn...
        </div>
      )}

      {error && (
        <div className="mb-6 rounded-xl bg-red-50 border border-red-100 p-4 text-sm text-red-700 font-bold text-center">
          {error}
        </div>
      )}

      {cartItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-200 py-24 text-center space-y-4">
          <p className="text-sm text-gray-400 font-medium">
            Giỏ hàng thuê của bạn đang trống.
          </p>
          <Link
            href={ROUTES.explore}
            className="inline-block rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 shadow-sm shadow-blue-500/10"
          >
            Khám phá sản phẩm ngay
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          
          {/* List of items */}
          <div className="space-y-4 lg:col-span-8">
            {cartItems.map((item) => {
              const days = calculateDays(item.startDate, item.endDate);
              const subtotal = calculateItemTotal(item);

              return (
                <div
                  key={item.productId}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-gray-100 bg-white p-5 shadow-sm"
                >
                  <div className="space-y-1.5">
                    <h3 className="text-base font-bold text-gray-900">{item.productName}</h3>
                    <div className="text-xs text-gray-500 font-medium space-y-0.5">
                      <p>Ngày thuê: <strong className="text-gray-700">{item.startDate}</strong> đến <strong className="text-gray-700">{item.endDate}</strong> ({days} ngày)</p>
                      <p>Đơn giá: <strong className="text-gray-700">{item.pricePerDay.toLocaleString("vi-VN")}đ</strong> / ngày</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-6 border-t sm:border-t-0 border-gray-50 pt-3 sm:pt-0">
                    <div className="text-right">
                      <span className="block text-xs font-bold text-gray-400 uppercase tracking-wider">Thành tiền</span>
                      <span className="text-base font-black text-blue-600">
                        {subtotal.toLocaleString("vi-VN")}đ
                      </span>
                    </div>

                    <button
                      onClick={() => removeFromCart(item.productId)}
                      className="rounded-lg border border-gray-100 p-2 text-red-500 hover:bg-red-50 transition"
                      title="Xóa khỏi giỏ hàng"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={2}
                        stroke="currentColor"
                        className="w-4.5 h-4.5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Checkout Panel */}
          <div className="lg:col-span-4">
            <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm space-y-6">
              <h2 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-4">Tóm tắt đơn hàng</h2>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-gray-500 font-medium">
                  <span>Tổng số mặt hàng:</span>
                  <span className="font-bold text-gray-800">{cartItems.length}</span>
                </div>
                <hr className="border-gray-100" />
                <div className="flex justify-between text-base font-black text-gray-900">
                  <span>Tổng số tiền:</span>
                  <span className="text-blue-600">{grandTotal.toLocaleString("vi-VN")}đ</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                disabled={loading || success}
                className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 shadow-sm shadow-blue-500/10 disabled:bg-blue-300"
              >
                {loading ? "Đang xử lý..." : user ? "Đặt thuê ngay" : "Đăng nhập để đặt thuê"}
              </button>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}

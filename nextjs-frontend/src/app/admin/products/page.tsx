"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { listAllProductsForAdmin, approveProduct, rejectProduct } from "@/services/admin.service";
import { useAuthStore } from "@/store/auth.store";
import { ROUTES } from "@/constants/routes.constant";
import type { ProductSummary } from "@/types/product.type";

type ModerationTab = "PENDING" | "APPROVED" | "REJECTED" | "ALL";

export default function AdminProductsPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ModerationTab>("PENDING");
  
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    if (!user || user.role !== "ADMIN") {
      router.push(ROUTES.home);
    }
  }, [user, router]);

  const fetchProducts = async () => {
    if (!user || user.role !== "ADMIN") return;
    setLoading(true);
    try {
      const statusParam = activeTab === "ALL" ? undefined : activeTab;
      const res = await listAllProductsForAdmin(statusParam, page, 10);
      setProducts(res.items);
      setTotalPages(res.totalPages);
    } catch (err) {
      console.error("Lỗi khi tải danh sách sản phẩm quản trị:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [page, activeTab, user]);

  const handleApprove = async (id: string) => {
    try {
      await approveProduct(id);
      fetchProducts(); // Refresh list
    } catch (err: any) {
      alert(err.response?.data?.message || "Không thể phê duyệt sản phẩm.");
    }
  };

  const handleReject = async (id: string) => {
    try {
      await rejectProduct(id);
      fetchProducts(); // Refresh list
    } catch (err: any) {
      alert(err.response?.data?.message || "Không thể từ chối sản phẩm.");
    }
  };

  if (!user || user.role !== "ADMIN") return null;

  return (
    <div className="mx-auto max-w-5xl px-6 py-12 space-y-6">
      <div className="flex items-center justify-between border-b border-gray-100 pb-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-black text-gray-900">Kiểm duyệt sản phẩm</h1>
          <p className="text-xs text-gray-500 font-medium">Phê duyệt hoặc từ chối sản phẩm đăng thuê mới</p>
        </div>
        <button
          onClick={() => router.push(ROUTES.admin)}
          className="text-xs font-bold text-gray-500 hover:text-blue-600 transition"
        >
          ← Quay lại
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-100 pb-px overflow-x-auto">
        {(["PENDING", "APPROVED", "REJECTED", "ALL"] as ModerationTab[]).map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                setPage(0);
              }}
              className={`border-b-2 px-4 py-2 text-xs font-bold transition duration-150 ${
                isActive
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              {tab === "PENDING" ? "Chờ duyệt" :
               tab === "APPROVED" ? "Đã duyệt" :
               tab === "REJECTED" ? "Từ chối" : "Tất cả"}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="flex h-48 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        </div>
      ) : (
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
          {products.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-400 font-bold uppercase tracking-wider">
                    <th className="pb-3 pr-4">Sản phẩm</th>
                    <th className="pb-3 pr-4">Người đăng</th>
                    <th className="pb-3 pr-4">Danh mục</th>
                    <th className="pb-3 pr-4">Giá thuê</th>
                    <th className="pb-3 pr-4">Trạng thái</th>
                    <th className="pb-3 text-right">Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((prod) => (
                    <tr key={prod.id} className="border-b border-gray-50 last:border-0">
                      <td className="py-4 pr-4 font-bold text-gray-800">{prod.name}</td>
                      <td className="py-4 pr-4 text-gray-500 font-medium">{prod.ownerName}</td>
                      <td className="py-4 pr-4 text-gray-500 font-medium">{prod.category.name}</td>
                      <td className="py-4 pr-4 font-bold text-blue-600">{prod.pricePerDay.toLocaleString("vi-VN")}đ/ngày</td>
                      <td className="py-4 pr-4">
                        <span className={`inline-block rounded-full px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                          prod.status === "APPROVED" ? "bg-emerald-100 text-emerald-700" :
                          prod.status === "PENDING" ? "bg-amber-100 text-amber-700" :
                          "bg-red-100 text-red-700"
                        }`}>
                          {prod.status}
                        </span>
                      </td>
                      <td className="py-4 text-right">
                        {prod.status === "PENDING" && (
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleApprove(prod.id)}
                              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition"
                            >
                              Duyệt
                            </button>
                            <button
                              onClick={() => handleReject(prod.id)}
                              className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 transition"
                            >
                              Từ chối
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-center text-xs text-gray-400 py-6 font-medium">Không có sản phẩm nào ở trạng thái này.</p>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4 border-t border-gray-50">
              <button
                disabled={page === 0}
                onClick={() => setPage(page - 1)}
                className="rounded-lg border border-gray-200 bg-white p-2 text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Trước
              </button>
              <span className="text-xs font-bold text-gray-600">
                Trang {page + 1} / {totalPages}
              </span>
              <button
                disabled={page >= totalPages - 1}
                onClick={() => setPage(page + 1)}
                className="rounded-lg border border-gray-200 bg-white p-2 text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Sau
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createProductSchema, type CreateProductFormValues } from "@/schemas/product.schema";
import { createProduct, getCategories } from "@/services/product.service";
import { useAuthStore } from "@/store/auth.store";
import { ROUTES } from "@/constants/routes.constant";
import type { Category } from "@/types/product.type";
import ProductImageUpload from "@/components/product-image-upload";

export default function CreateProductPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Redirect if not logged in
  useEffect(() => {
    if (!user) {
      router.push(ROUTES.login);
    }
  }, [user, router]);

  // Load dynamic categories
  useEffect(() => {
    getCategories()
      .then((res) => setCategories(res))
      .catch((err) => console.error("Lỗi khi tải danh mục:", err));
  }, []);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors }
  } = useForm<CreateProductFormValues>({
    resolver: zodResolver(createProductSchema),
    defaultValues: {
      name: "",
      description: "",
      pricePerDay: 0,
      depositAmount: 0,
      categoryId: "",
      address: "",
      images: []
    }
  });

  const onSubmit = async (data: CreateProductFormValues) => {
    setError(null);
    setLoading(true);
    try {
      await createProduct(data);
      router.push(ROUTES.profile); // Redirect to user profile (My Products)
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.message ||
          "Đăng sản phẩm thất bại. Vui lòng kiểm tra lại thông tin."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-black text-gray-900">Đăng sản phẩm mới</h1>
          <p className="text-sm text-gray-500">
            Cung cấp thông tin chi tiết về sản phẩm để bắt đầu cho thuê
          </p>
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Name */}
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700">Tên sản phẩm</label>
            <input
              type="text"
              placeholder="Ví dụ: Máy ảnh Sony A7 III"
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none transition focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
              {...register("name")}
            />
            {errors.name && (
              <p className="text-xs text-red-500">{errors.name.message}</p>
            )}
          </div>

          {/* Category */}
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700">Danh mục sản phẩm</label>
            <select
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none transition focus:border-blue-600 focus:ring-1 focus:ring-blue-600 bg-white"
              {...register("categoryId")}
            >
              <option value="">Chọn danh mục</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {errors.categoryId && (
              <p className="text-xs text-red-500">Vui lòng chọn danh mục hợp lệ.</p>
            )}
          </div>

          {/* Price per day */}
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700">Giá thuê / ngày (VNĐ)</label>
            <input
              type="number"
              placeholder="200000"
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none transition focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
              {...register("pricePerDay")}
            />
            {errors.pricePerDay && (
              <p className="text-xs text-red-500">Giá thuê phải là số dương.</p>
            )}
          </div>

          {/* Deposit amount */}
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700">Số tiền đặt cọc (VNĐ)</label>
            <input
              type="number"
              placeholder="500000"
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none transition focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
              {...register("depositAmount")}
            />
            {errors.depositAmount && (
              <p className="text-xs text-red-500">Số tiền cọc không thể âm.</p>
            )}
          </div>

          {/* Address */}
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700">Địa chỉ / Khu vực</label>
            <input
              type="text"
              placeholder="Ví dụ: Hai Bà Trưng, HN"
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none transition focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
              {...register("address")}
            />
            {errors.address && (
              <p className="text-xs text-red-500">{errors.address.message}</p>
            )}
          </div>

          {/* Product Image Upload */}
          <div className="space-y-1">
            <Controller
              control={control}
              name="images"
              render={({ field }) => (
                <ProductImageUpload
                  value={field.value || []}
                  onChange={field.onChange}
                />
              )}
            />
            {errors.images && (
              <p className="text-xs text-red-500">{errors.images.message}</p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-700">Mô tả chi tiết</label>
            <textarea
              placeholder="Mô tả tình trạng đồ dùng, phụ kiện đi kèm, lưu ý khi thuê..."
              rows={5}
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none transition focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
              {...register("description")}
            />
            {errors.description && (
              <p className="text-xs text-red-500">{errors.description.message}</p>
            )}
          </div>

          {/* Submit */}
          <div className="flex gap-4 pt-2">
            <button
              type="button"
              onClick={() => router.back()}
              className="w-1/2 rounded-lg border border-gray-200 py-3 font-semibold text-gray-700 hover:bg-gray-50 transition"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="w-1/2 rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:bg-blue-300 shadow-sm shadow-blue-500/10"
            >
              {loading ? "Đang đăng..." : "Đăng sản phẩm"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

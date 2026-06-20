import { API_ENDPOINTS } from "@/constants/api.constant";
import { apiClient } from "@/lib/axios";
import type { BanUserValues } from "@/schemas/user.schema";
import type { ApiRes, PaginatedRes } from "@/types/common.type";
import type { ProductDetail, ProductSummary } from "@/types/product.type";
import type { User } from "@/types/user.type";

export async function listUsers(page: number, size: number): Promise<PaginatedRes<User>> {
  const response = await apiClient.get<ApiRes<PaginatedRes<User>>>(API_ENDPOINTS.users.adminList, {
    params: { page, size }
  });
  return response.data.data;
}

export async function updateUserBanStatus(userId: string, request: BanUserValues): Promise<User> {
  const response = await apiClient.patch<ApiRes<User>>(API_ENDPOINTS.users.adminBan(userId), request);
  return response.data.data;
}

export async function approveProduct(productId: string): Promise<ProductDetail> {
  const response = await apiClient.patch<ApiRes<ProductDetail>>(API_ENDPOINTS.products.approve(productId));
  return response.data.data;
}

export async function rejectProduct(productId: string): Promise<ProductDetail> {
  const response = await apiClient.patch<ApiRes<ProductDetail>>(API_ENDPOINTS.products.reject(productId));
  return response.data.data;
}

export async function listAllProductsForAdmin(status?: string, page?: number, size?: number): Promise<PaginatedRes<ProductSummary>> {
  const response = await apiClient.get<ApiRes<PaginatedRes<ProductSummary>>>("/admin/products", {
    params: { status, page, size }
  });
  return response.data.data;
}

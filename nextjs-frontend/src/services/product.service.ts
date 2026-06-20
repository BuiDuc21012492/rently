import { API_ENDPOINTS } from "@/constants/api.constant";
import { apiClient } from "@/lib/axios";
import type { CreateProductFormValues, UpdateProductFormValues } from "@/schemas/product.schema";
import type { ApiRes, PaginatedRes } from "@/types/common.type";
import type { Category, ProductDetail, ProductSearchParams, ProductSummary } from "@/types/product.type";

export async function searchProducts(params: ProductSearchParams): Promise<PaginatedRes<ProductSummary>> {
  const response = await apiClient.get<ApiRes<PaginatedRes<ProductSummary>>>(API_ENDPOINTS.products.list, {
    params
  });
  return response.data.data;
}

export async function getProductDetail(productId: string): Promise<ProductDetail> {
  const response = await apiClient.get<ApiRes<ProductDetail>>(API_ENDPOINTS.products.detail(productId));
  return response.data.data;
}

export async function createProduct(request: CreateProductFormValues): Promise<ProductDetail> {
  const response = await apiClient.post<ApiRes<ProductDetail>>(API_ENDPOINTS.products.create, request);
  return response.data.data;
}

export async function updateProduct(productId: string, request: UpdateProductFormValues): Promise<ProductDetail> {
  const response = await apiClient.put<ApiRes<ProductDetail>>(API_ENDPOINTS.products.update(productId), request);
  return response.data.data;
}

export async function getCategories(): Promise<Category[]> {
  const response = await apiClient.get<ApiRes<Category[]>>(API_ENDPOINTS.categories.list);
  return response.data.data;
}

export async function getMyProducts(): Promise<ProductSummary[]> {
  const response = await apiClient.get<ApiRes<ProductSummary[]>>("/products/my");
  return response.data.data;
}

export async function uploadProductImages(files: File[]): Promise<string[]> {
  const formData = new FormData();
  files.forEach((file) => {
    formData.append("files[]", file);
  });

  const response = await apiClient.post<ApiRes<{ images: { id: number; url: string }[] }>>(
    "/uploads/product-images",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data"
      }
    }
  );

  return response.data.data.images.map((img) => img.url);
}

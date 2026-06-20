import { API_ENDPOINTS } from "@/constants/api.constant";
import { apiClient } from "@/lib/axios";
import type { CreateReviewFormValues } from "@/schemas/rental.schema";
import type { ApiRes } from "@/types/common.type";
import type { Review } from "@/types/review.type";

export async function createReview(request: CreateReviewFormValues): Promise<Review> {
  const response = await apiClient.post<ApiRes<Review>>(API_ENDPOINTS.reviews.create, request);
  return response.data.data;
}

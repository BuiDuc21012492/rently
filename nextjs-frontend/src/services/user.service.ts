import { API_ENDPOINTS } from "@/constants/api.constant";
import { apiClient } from "@/lib/axios";
import type { UpdateUserFormValues } from "@/schemas/user.schema";
import type { ApiRes } from "@/types/common.type";
import type { User } from "@/types/user.type";

export async function getCurrentUser(): Promise<User> {
  const response = await apiClient.get<ApiRes<User>>(API_ENDPOINTS.users.me);
  return response.data.data;
}

export async function updateCurrentUser(request: UpdateUserFormValues): Promise<User> {
  const response = await apiClient.put<ApiRes<User>>(API_ENDPOINTS.users.me, request);
  return response.data.data;
}

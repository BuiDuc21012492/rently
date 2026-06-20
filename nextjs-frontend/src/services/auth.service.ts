import { API_ENDPOINTS } from "@/constants/api.constant";
import { apiClient } from "@/lib/axios";
import type { LoginFormValues, RefreshTokenValues, RegisterFormValues } from "@/schemas/auth.schema";
import type { ApiRes } from "@/types/common.type";
import type { AuthResponse } from "@/types/user.type";

export async function login(request: LoginFormValues): Promise<AuthResponse> {
  const response = await apiClient.post<ApiRes<AuthResponse>>(API_ENDPOINTS.auth.login, request);
  return response.data.data;
}

export async function register(request: RegisterFormValues): Promise<AuthResponse> {
  const response = await apiClient.post<ApiRes<AuthResponse>>(API_ENDPOINTS.auth.register, request);
  return response.data.data;
}

export async function refreshToken(request: RefreshTokenValues): Promise<AuthResponse> {
  const response = await apiClient.post<ApiRes<AuthResponse>>(API_ENDPOINTS.auth.refresh, request);
  return response.data.data;
}

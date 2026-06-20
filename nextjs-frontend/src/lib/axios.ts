import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import { API_BASE_URL } from "@/constants/api.constant";
import { AUTH_ACCESS_TOKEN_COOKIE_NAME } from "@/constants/app.constant";
import { ROUTES } from "@/constants/routes.constant";
import type { ApiRes } from "@/types/common.type";

const AUTH_HEADER_PREFIX = "Bearer";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json"
  },
  withCredentials: true
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = readCookie(AUTH_ACCESS_TOKEN_COOKIE_NAME);
  if (token) {
    config.headers.Authorization = `${AUTH_HEADER_PREFIX} ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiRes<unknown>>) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      window.location.assign(ROUTES.login);
    }
    return Promise.reject(error);
  }
);

function readCookie(name: string): string | null {
  if (typeof document === "undefined") {
    return null;
  }

  const cookie = document.cookie
    .split("; ")
    .find((item) => item.startsWith(`${name}=`));

  if (!cookie) {
    return null;
  }

  return decodeURIComponent(cookie.substring(name.length + 1));
}

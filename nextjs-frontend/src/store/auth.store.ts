"use client";

import { create } from "zustand";
import {
  AUTH_ACCESS_TOKEN_COOKIE_NAME,
  AUTH_REFRESH_TOKEN_COOKIE_NAME,
  AUTH_ROLE_COOKIE_NAME
} from "@/constants/app.constant";
import type { AuthResponse, User } from "@/types/user.type";

const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;
const COOKIE_EXPIRED_MAX_AGE_SECONDS = 0;

type AuthState = {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  setAuth: (auth: AuthResponse) => void;
  setUser: (user: User | null) => void;
  logout: () => void;
};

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

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: typeof document !== "undefined" ? readCookie(AUTH_ACCESS_TOKEN_COOKIE_NAME) : null,
  refreshToken: typeof document !== "undefined" ? readCookie(AUTH_REFRESH_TOKEN_COOKIE_NAME) : null,
  setAuth: (auth) => {
    writeCookie(AUTH_ACCESS_TOKEN_COOKIE_NAME, auth.accessToken, COOKIE_MAX_AGE_SECONDS);
    writeCookie(AUTH_REFRESH_TOKEN_COOKIE_NAME, auth.refreshToken, COOKIE_MAX_AGE_SECONDS);
    writeCookie(AUTH_ROLE_COOKIE_NAME, auth.user.role, COOKIE_MAX_AGE_SECONDS);
    set({
      user: auth.user,
      accessToken: auth.accessToken,
      refreshToken: auth.refreshToken
    });
  },
  setUser: (user) => set({ user }),
  logout: () => {
    writeCookie(AUTH_ACCESS_TOKEN_COOKIE_NAME, "", COOKIE_EXPIRED_MAX_AGE_SECONDS);
    writeCookie(AUTH_REFRESH_TOKEN_COOKIE_NAME, "", COOKIE_EXPIRED_MAX_AGE_SECONDS);
    writeCookie(AUTH_ROLE_COOKIE_NAME, "", COOKIE_EXPIRED_MAX_AGE_SECONDS);
    set({ user: null, accessToken: null, refreshToken: null });
  }
}));

function writeCookie(name: string, value: string, maxAgeSeconds: number): void {
  if (typeof document === "undefined") {
    return;
  }

  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax`;
}

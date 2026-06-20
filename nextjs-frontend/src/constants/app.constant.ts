import type { UserRole } from "@/types/user.type";
import { ROUTES } from "./routes.constant";

export const ITEMS_PER_PAGE = 12;

export const AUTH_ACCESS_TOKEN_COOKIE_NAME = "rently_access_token";
export const AUTH_REFRESH_TOKEN_COOKIE_NAME = "rently_refresh_token";
export const AUTH_ROLE_COOKIE_NAME = "rently_role";

export const DATE_FORMAT = "dd/MM/yyyy";

export const UI_MESSAGES = {
  appName: "Rently",
  navigation: {
    home: "Trang chu",
    explore: "Kham pha",
    cart: "Gio thue",
    profile: "Tai khoan",
    admin: "Quan tri"
  },
  footer: {
    copyright: "Nen tang cho thue do ngang hang"
  },
  errors: {
    unauthorized: "Vui long dang nhap de tiep tuc.",
    forbidden: "Ban khong co quyen truy cap khu vuc nay.",
    unexpected: "Da co loi xay ra."
  }
} as const;

export const MAIN_NAV_ITEMS = [
  { label: UI_MESSAGES.navigation.home, href: ROUTES.home },
  { label: UI_MESSAGES.navigation.explore, href: ROUTES.explore },
  { label: UI_MESSAGES.navigation.cart, href: ROUTES.cart },
  { label: UI_MESSAGES.navigation.profile, href: ROUTES.profile }
] as const;

export const ADMIN_NAV_ITEMS = [
  { label: UI_MESSAGES.navigation.admin, href: ROUTES.admin },
  { label: UI_MESSAGES.navigation.profile, href: ROUTES.adminUsers },
  { label: UI_MESSAGES.navigation.explore, href: ROUTES.adminProducts }
] as const;

export const ADMIN_ROLE: UserRole = "ADMIN";

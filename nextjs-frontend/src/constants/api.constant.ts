export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8081/api";

export const API_ENDPOINTS = {
  auth: {
    login: "/auth/login",
    register: "/auth/register",
    refresh: "/auth/refresh"
  },
  payments: {
    deposit: (orderId: string) => `/payments/deposit/${orderId}`,
    status: (paymentId: string) => `/payments/${paymentId}/status`,
    simulateSuccess: (paymentId: string) => `/payments/${paymentId}/simulate-success`,
    settle: (rentalId: string) => `/payments/settle/${rentalId}`
  },
  users: {
    me: "/users/me",
    adminList: "/admin/users",
    adminBan: (userId: string) => `/admin/users/${userId}/ban`
  },
  products: {
    list: "/products",
    detail: (productId: string) => `/products/${productId}`,
    create: "/products",
    update: (productId: string) => `/products/${productId}`,
    approve: (productId: string) => `/admin/products/${productId}/approve`,
    reject: (productId: string) => `/admin/products/${productId}/reject`
  },
  rentals: {
    create: "/rentals",
    mine: "/rentals/my",
    status: (rentalId: string) => `/rentals/${rentalId}/status`
  },
  reviews: {
    create: "/reviews"
  },
  categories: {
    list: "/categories"
  }
} as const;

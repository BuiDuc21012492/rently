export const ROUTES = {
  home: "/",
  login: "/login",
  register: "/register",
  explore: "/explore",
  productDetail: (productId: string) => `/product/${productId}`,
  cart: "/cart",
  profile: "/profile",
  myProducts: "/profile/my-products",
  createProduct: "/create-product",
  admin: "/admin",
  adminUsers: "/admin/users",
  adminProducts: "/admin/products"
} as const;

export const PROTECTED_ROUTE_PREFIXES = [ROUTES.cart, ROUTES.profile, ROUTES.createProduct] as const;

export const ADMIN_ROUTE_PREFIX = ROUTES.admin;

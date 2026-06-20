export type ProductStatus = "PENDING" | "APPROVED" | "REJECTED" | "HIDDEN";

export type Category = {
  id: string;
  name: string;
  slug: string;
  iconUrl: string | null;
  productCount?: number | null;
};

export type ProductImage = {
  id?: string;
  imageUrl: string;
  displayOrder: number;
  isCover: boolean;
};

export type ProductSummary = {
  id: string;
  name: string;
  pricePerDay: number;
  depositAmount: number;
  status: ProductStatus;
  address: string;
  category: Category;
  ownerId: string;
  ownerName: string;
  averageRating?: number;
  coverImageUrl?: string | null;
};

export type ProductDetail = ProductSummary & {
  description: string | null;
  createdAt: string;
  updatedAt: string;
  images?: ProductImage[];
};

export type ProductSearchParams = {
  keyword?: string;
  categoryIds?: string;
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
  distance?: number;
  latitude?: number;
  longitude?: number;
  page?: number;
  size?: number;
  sort?: string;
};

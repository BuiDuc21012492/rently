export type ApiRes<TData> = {
  success: boolean;
  message: string;
  data: TData;
};

export type PaginatedRes<TItem> = {
  items: TItem[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
};

export type ApiErrorDetail = {
  field: string;
  message: string;
};

export type Nullable<TValue> = TValue | null;

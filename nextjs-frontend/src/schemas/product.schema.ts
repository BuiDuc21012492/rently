import { z } from "zod";
import { ITEMS_PER_PAGE } from "@/constants/app.constant";

export const createProductSchema = z.object({
  name: z.string().min(1, "Vui lòng nhập tên sản phẩm").max(180),
  description: z.string().max(5000).optional(),
  pricePerDay: z.coerce.number().positive("Giá thuê phải lớn hơn 0"),
  depositAmount: z.coerce.number().nonnegative("Tiền cọc không được âm"),
  categoryId: z.string().uuid("Vui lòng chọn danh mục"),
  address: z.string().min(1, "Vui lòng nhập địa chỉ"),
  images: z.array(
    z.object({
      imageUrl: z.string(),
      displayOrder: z.number(),
      isCover: z.boolean()
    })
  ).min(1, "Vui lòng tải lên ít nhất 1 hình ảnh").max(10, "Tối đa 10 hình ảnh")
});

export const updateProductSchema = createProductSchema;

export const productSearchSchema = z.object({
  keyword: z.string().optional(),
  categoryId: z.string().uuid().optional(),
  minPrice: z.coerce.number().positive().optional(),
  maxPrice: z.coerce.number().positive().optional(),
  location: z.string().optional(),
  page: z.coerce.number().int().nonnegative().default(0),
  size: z.coerce.number().int().positive().default(ITEMS_PER_PAGE)
});

export type CreateProductFormValues = z.infer<typeof createProductSchema>;
export type UpdateProductFormValues = z.infer<typeof updateProductSchema>;
export type ProductSearchValues = z.infer<typeof productSearchSchema>;

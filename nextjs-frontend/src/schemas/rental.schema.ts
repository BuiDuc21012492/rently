import { z } from "zod";

export const createRentalSchema = z
  .object({
    productId: z.string().uuid(),
    startDate: z.string().min(1),
    endDate: z.string().min(1)
  })
  .refine((value) => value.endDate >= value.startDate, {
    path: ["endDate"]
  });

export const updateRentalStatusSchema = z.object({
  status: z.enum(["CREATED", "RENTING", "RETURNING", "COMPLETED", "DISPUTED"])
});

export const createReviewSchema = z.object({
  rentalId: z.string().uuid(),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().max(2000).optional()
});

export type CreateRentalFormValues = z.infer<typeof createRentalSchema>;
export type UpdateRentalStatusValues = z.infer<typeof updateRentalStatusSchema>;
export type CreateReviewFormValues = z.infer<typeof createReviewSchema>;

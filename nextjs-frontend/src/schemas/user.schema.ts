import { z } from "zod";

export const updateUserSchema = z.object({
  name: z.string().min(1).max(120),
  phone: z.string().min(8).max(30),
  avatarUrl: z.string().url().optional()
});

export const banUserSchema = z.object({
  banned: z.boolean()
});

export type UpdateUserFormValues = z.infer<typeof updateUserSchema>;
export type BanUserValues = z.infer<typeof banUserSchema>;

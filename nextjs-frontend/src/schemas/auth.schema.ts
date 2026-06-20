import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export const registerSchema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email(),
  phone: z.string().min(8).max(30),
  password: z.string().min(8).regex(/^(?=.*[A-Za-z])(?=.*\d).+$/)
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1)
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type RefreshTokenValues = z.infer<typeof refreshTokenSchema>;

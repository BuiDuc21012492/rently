import { z } from "zod";

export const settlePaymentSchema = z.object({
  depreciationAmount: z
    .number({
      required_error: "Vui lòng nhập chi phí khấu hao",
      invalid_type_error: "Chi phí khấu hao phải là một số"
    })
    .min(0, "Chi phí khấu hao không thể âm")
});

export type SettlePaymentValues = z.infer<typeof settlePaymentSchema>;

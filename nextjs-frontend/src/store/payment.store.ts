import { create } from "zustand";
import type { PaymentQrResponse } from "@/services/payment.service";

type PaymentState = {
  activePayment: PaymentQrResponse | null;
  status: "IDLE" | "PENDING" | "SUCCESS" | "FAILED" | "EXPIRED" | "REFUNDED";
  setPayment: (payment: PaymentQrResponse | null) => void;
  setStatus: (status: PaymentState["status"]) => void;
  reset: () => void;
};

export const usePaymentStore = create<PaymentState>((set) => ({
  activePayment: null,
  status: "IDLE",
  setPayment: (activePayment) => set({ activePayment, status: activePayment ? "PENDING" : "IDLE" }),
  setStatus: (status) => set({ status }),
  reset: () => set({ activePayment: null, status: "IDLE" })
}));

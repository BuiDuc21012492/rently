import { API_ENDPOINTS } from "@/constants/api.constant";
import { apiClient } from "@/lib/axios";
import type { ApiRes } from "@/types/common.type";
import type { Rental } from "@/types/rental.type";

export type PaymentQrResponse = {
  paymentId: string;
  amount: number;
  qrImageUrl: string;
  expiredAt: string;
};

export type PaymentStatusResponse = {
  status: "PENDING" | "SUCCESS" | "FAILED" | "EXPIRED" | "REFUNDED";
};

export async function generateDepositQr(orderId: string): Promise<PaymentQrResponse> {
  const response = await apiClient.post<ApiRes<PaymentQrResponse>>(API_ENDPOINTS.payments.deposit(orderId));
  return response.data.data;
}

export async function checkPaymentStatus(paymentId: string): Promise<PaymentStatusResponse> {
  const response = await apiClient.get<ApiRes<PaymentStatusResponse>>(API_ENDPOINTS.payments.status(paymentId));
  return response.data.data;
}

export async function simulatePaymentSuccess(paymentId: string): Promise<PaymentStatusResponse> {
  const response = await apiClient.post<ApiRes<PaymentStatusResponse>>(API_ENDPOINTS.payments.simulateSuccess(paymentId));
  return response.data.data;
}

export type DepreciationData = {
  depreciationAmount: number;
  reason: string;
  evidenceImages: string[];
};

export type DisputeData = {
  reason: string;
  evidenceImages: string[];
};

export type AdminDecisionData = {
  finalDepreciationAmount: number;
  decisionNote: string;
};

export async function submitDepreciation(rentalId: string, data: DepreciationData): Promise<Rental> {
  const response = await apiClient.post<ApiRes<Rental>>(`/payments/rentals/${rentalId}/depreciation`, data);
  return response.data.data;
}

export async function acceptDepreciation(rentalId: string): Promise<Rental> {
  const response = await apiClient.post<ApiRes<Rental>>(`/payments/rentals/${rentalId}/depreciation/accept`);
  return response.data.data;
}

export async function submitDispute(rentalId: string, data: DisputeData): Promise<Rental> {
  const response = await apiClient.post<ApiRes<Rental>>(`/payments/rentals/${rentalId}/dispute`, data);
  return response.data.data;
}

export async function resolveDispute(rentalId: string, data: AdminDecisionData): Promise<Rental> {
  const response = await apiClient.post<ApiRes<Rental>>(`/payments/admin/rentals/${rentalId}/dispute/resolve`, data);
  return response.data.data;
}

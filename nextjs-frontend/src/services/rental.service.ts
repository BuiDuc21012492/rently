import { API_ENDPOINTS } from "@/constants/api.constant";
import { apiClient } from "@/lib/axios";
import type { CreateRentalFormValues, UpdateRentalStatusValues } from "@/schemas/rental.schema";
import type { ApiRes } from "@/types/common.type";
import type { Rental } from "@/types/rental.type";

export async function createRental(request: CreateRentalFormValues): Promise<Rental> {
  const response = await apiClient.post<ApiRes<Rental>>(API_ENDPOINTS.rentals.create, request);
  return response.data.data;
}

export async function getMyRentals(): Promise<Rental[]> {
  const response = await apiClient.get<ApiRes<Rental[]>>(API_ENDPOINTS.rentals.mine);
  return response.data.data;
}

export async function updateRentalStatus(rentalId: string, request: UpdateRentalStatusValues): Promise<Rental> {
  const response = await apiClient.patch<ApiRes<Rental>>(API_ENDPOINTS.rentals.status(rentalId), request);
  return response.data.data;
}

export async function getDisputedRentals(): Promise<Rental[]> {
  const response = await apiClient.get<ApiRes<Rental[]>>("/rentals/disputed");
  return response.data.data;
}

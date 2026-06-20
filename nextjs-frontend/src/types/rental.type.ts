export type RentalStatus = "CREATED" | "RENTING" | "RETURNING" | "DEPRECIATION_SUBMITTED" | "COMPLETED" | "DISPUTED" | "CANCELLED";

export type Rental = {
  id: string;
  productId: string;
  productName: string;
  renterId: string;
  renterName: string;
  startDate: string;
  endDate: string;
  totalPrice: number;
  depositAmount: number;
  status: RentalStatus;
  createdAt: string;
  updatedAt: string;
  proposedDepreciationAmount?: number | null;
  depreciationReason?: string | null;
  depreciationEvidenceUrls?: string[] | null;
  disputeReason?: string | null;
  disputeEvidenceUrls?: string[] | null;
  disputeStatus?: string | null;
  adminDecisionFinalDepreciation?: number | null;
  adminDecisionNote?: string | null;
};

export type CartItem = {
  productId: string;
  productName: string;
  pricePerDay: number;
  startDate: string;
  endDate: string;
};

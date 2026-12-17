export interface CreateBusinessPayload {
  title: string;
  websiteUrl?: string;
  country?: string;
  category?: string;
}

export interface BusinessResponse {
  id: string;
  businessId?: string;
  title: string;
  [key: string]: unknown;
}

export interface PartnerStats {
  partnerCode: string | null;
  pending: number;
  available: number;
  transferred: number;
  totalEarned: number;
  partnerClicksCount: number;
  partnerSignupsCount: number;
  chartData: { date: string; amount: number }[];
}

export interface ReferredBusiness {
  id: string;
  title: string;
  createdAt: string;
  totalEarned: number;
}

export interface CommissionLedger {
  id: string;
  partnerBusinessId: string;
  businessId: string;
  whopOrderId: string;
  grossAmount: number;
  applicationFee: number;
  commissionAmount: number;
  status: "PENDING" | "AVAILABLE" | "TRANSFERRED" | "CANCELLED";
  sourceType: "PAYMENT" | "TRANSFER";
  availableAt: string;
  createdAt: string;
  updatedAt: string;
  business?: {
    title: string;
  };
}

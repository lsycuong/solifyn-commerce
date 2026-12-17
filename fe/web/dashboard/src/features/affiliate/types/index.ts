export interface ProgramSettings {
  defaultProgram: {
    id: string | null;
    businessId: string;
    productId: string | null;
    collectionId: string | null;
    isActive: boolean;
    commissionRate: number;
    calculationMode: "BEFORE_FEES" | "AFTER_FEES";
    showOnMarketplace: boolean;
    approvalMode: "AUTO" | "MANUAL";
  };
  overrides: {
    id: string;
    businessId: string;
    productId: string | null;
    collectionId: string | null;
    isActive: boolean;
    commissionRate: number;
    calculationMode: "BEFORE_FEES" | "AFTER_FEES";
    showOnMarketplace: boolean;
    approvalMode: "AUTO" | "MANUAL";
    product?: { id: string; name: string; price: number };
    collection?: { id: string; name: string };
  }[];
}

export interface ProgramConnection {
  id: string;
  affiliateBusinessId: string;
  storeName: string;
  avatarUrl: string | null;
  partnerCode: string | null;
  status: "PENDING_APPROVAL" | "ACTIVE" | "REJECTED" | "ARCHIVED";
  createdAt: string;
  totalSalesAmount: number;
  totalCommissionPaid: number;
  clicksCount: number;
  signupsCount: number;
}

export interface ProgramLedgerEntry {
  id: string;
  whopOrderId: string;
  grossAmount: number;
  netAmount: number;
  commissionAmount: number;
  calculationMode: string;
  status: "PENDING" | "AVAILABLE" | "TRANSFERRED" | "CANCELLED";
  availableAt: string;
  createdAt: string;
  affiliateBusiness: {
    title: string;
    storePages?: { storeName: string }[];
  };
}

export interface EarningsStats {
  pending: number;
  available: number;
  transferred: number;
  totalEarned: number;
  chartData: { date: string; amount: number }[];
}

export interface EarningsConnection {
  id: string;
  businessId: string;
  storeName: string;
  avatarUrl: string | null;
  commissionRate: number;
  status: "PENDING_APPROVAL" | "ACTIVE" | "REJECTED" | "ARCHIVED";
  referralLink: string;
  totalEarned: number;
  clicksCount: number;
  signupsCount: number;
  createdAt: string;
}

export interface EarningsLedgerEntry {
  id: string;
  whopOrderId: string;
  grossAmount: number;
  netAmount: number;
  commissionAmount: number;
  calculationMode: string;
  status: "PENDING" | "AVAILABLE" | "TRANSFERRED" | "CANCELLED";
  availableAt: string;
  createdAt: string;
  business: {
    title: string;
    storePages?: { storeName: string }[];
  };
}

export interface MarketplaceStore {
  businessId: string;
  storeName: string;
  avatarUrl: string | null;
  commissionRate: number;
  calculationMode: "BEFORE_FEES" | "AFTER_FEES";
  gmv: number;
  status: "PENDING_APPROVAL" | "ACTIVE" | "REJECTED" | "ARCHIVED" | "NOT_JOINED";
  type?: "store" | "product" | "collection";
  productName?: string;
  productId?: string;
  collectionName?: string;
  collectionId?: string;
  price?: number;
  subdomain?: string;
  partnerCode?: string;
  qualityScore?: number;
}

export interface ProductOption {
  id: string;
  name: string;
  price: number;
}

export interface CollectionOption {
  id: string;
  name: string;
}

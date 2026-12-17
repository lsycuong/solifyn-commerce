import { IPaymentsResponse } from "@/features/transactions/types";

export type PricingType = 'one_time' | 'subscription' | 'single' | 'renewal';

export interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  currency: string;
  pricingType: PricingType;
  discount: number;
  brand?: string;
  taxCategory?: string;
  imageUrl?: string | null;
  image_url?: string | null;
  payWhatYouWant?: boolean;
  status?: string;
  createdAt: string;
  updatedAt: string;
  whopId?: string | null;
  is_archived?: boolean;
  productMeters?: any[];
}

export interface ProductsResponse {
  items: Product[];
  total_count: number;
}

export interface ProductDetailInitialData {
  product: Product;
  payments: IPaymentsResponse;
}

export interface CustomerSummary {
  customer_id: string;
  name: string;
  email: string;
  total: number;
  whop_user_id?: string;
  count?: number;
}

export interface ProductCustomersSummary {
  arpu: number;
  activeCustomers: number;
  split: {
    newPercentage: number;
    existingPercentage: number;
  };
  topCustomers: CustomerSummary[];
  topCountries: { code: string; total: number }[];
  customers: CustomerSummary[];
}

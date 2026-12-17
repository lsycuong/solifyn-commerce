export interface Merchant {
  id: string;
  whopId?: string;
  storeName?: string;
  businessAvatarUrl?: string;
  storePage?: {
    storeName?: string;
  };
}

export interface CheckoutProduct {
  id: string;
  businessId: string;
  name: string;
  currency: string;
  price: string | number;
  payWhatYouWant?: boolean;
  stock?: number;
  customFields?: any;
  merchant?: Merchant;
  discount?: number;
  files?: any[];
  productFiles?: any[];
  fileUrl?: string;
  hasLicenseKey?: boolean;
  livemode?: boolean;
  productMeters?: any[];
  pricingType?: string;
  trialPeriodDays?: number;
  expirationDays?: number;
  billingPeriod?: number;
  hasGithubAccess?: boolean;
  hasDiscordAccess?: boolean;
  hasFramerAccess?: boolean;
}

export interface FlatCollectionProduct extends CheckoutProduct {
  quantity: number;
}

export interface CheckoutCollection {
  id: string;
  businessId: string;
  name?: string;
  status?: string;
  createdAt?: string;
  merchant?: Merchant;
  products?: FlatCollectionProduct[];
  customFields?: any;
}

export type CheckoutItemResult =
  | { type: 'product'; data: CheckoutProduct }
  | { type: 'collection'; data: CheckoutCollection }
  | { type: 'error'; message: string; data?: never };

export interface DiscountValidation {
  valid: boolean;
  discount?: {
    type: 'percentage' | 'fixed';
    amount: number;
    currency?: string;
  };
}

export interface PricePreviewResult {
  convertedPrice: number;
  convertedCurrency: string;
}

export interface CheckoutSession {
  paymentId?: string;
  status?: string;
}

export interface CheckoutLinkData {
  customerEmail?: string;
  customerName?: string;
  country?: string;
  addressLine1?: string;
  city?: string;
  state?: string;
  postalCode?: string;
}

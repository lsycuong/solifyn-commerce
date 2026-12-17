export interface ISubscriptionUser {
  name: string;
  email: string;
  username?: string;
  phone_number?: string;
}

export interface IMeter {
  name: string;
}

export interface IProductMeter {
  meter?: IMeter;
  pricePerUnit: number | string;
  billingUnits?: number;
  freeThreshold?: number;
}

export interface IAddonConfig {
  productId: string;
  priceOverride?: string | number;
  isSeatAddon?: boolean;
}

export interface IProductMetadata {
  addons?: IAddonConfig[];
}

export interface IProduct {
  id?: string;
  title: string;
  productMeters?: IProductMeter[];
  metadata?: IProductMetadata;
  name?: string;
  price?: number;
  currency?: string;
  pricingType?: string;
}

export interface ISubscriptionPlan {
  id: string;
  metadata?: any;
  planType?: string;
}

export interface ISubscription {
  id: string;
  status: string;
  currency: string;
  amount: number | string;
  joined_at: string;
  renewal_period_end: string | null;
  cancel_at_period_end: boolean;
  payment_collection_paused: boolean;
  license_key: string | null;
  product?: IProduct;
  user?: ISubscriptionUser;
  plan?: ISubscriptionPlan;
}

export interface IAddonSelection {
  productId: string;
  name?: string;
  quantity: number;
}

export interface IBillingAddress {
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
}

export interface IPaymentCheckout {
  customFields?: {
    selectedAddons?: IAddonSelection[];
  };
}

export interface IPayment {
  id: string;
  whopId: string;
  amount: number | string;
  status: string;
  paymentMethod: string;
  billingReason: string;
  paidAt: string;
  currency: string;
  cardLast4?: string;
  checkout?: IPaymentCheckout;
  billingAddress?: IBillingAddress;
}

export interface ISubscriptionDetailResponse {
  subscription: ISubscription;
  payments?: IPayment[];
  product?: IProduct;
  purchasedAddons?: {
    productId: string;
    name: string;
    imageUrl: string | null;
    quantity: number;
  }[];
}

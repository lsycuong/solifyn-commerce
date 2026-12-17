export interface CreateBusinessPayload {
  title: string;
  websiteUrl?: string;
  country?: string;
  category?: string;
  referredByCode?: string;
}

export interface BusinessResponse {
  id: string;
  businessId?: string;
  title: string;
  [key: string]: unknown;
}

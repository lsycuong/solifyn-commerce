export interface FileAsset {
  name: string;
  size: number;
  type?: string;
  url?: string;
}

export interface DownloadPaymentItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
}

export interface DownloadPaymentInfo {
  id: string;
  paymentId: string;
  productId: string;
  customerName: string;
  businessName: string;
  businessAvatarUrl?: string;
  logoUrl?: string;
  status: string;
  items: DownloadPaymentItem[];
  files: FileAsset[];
}

export interface InstanceInfo {
  id: string;
  name: string;
  lastSeenAt: string;
  createdAt: string;
}

export interface LicenseInfo {
  id: string;
  key: string;
  status: string;
  activationLimit: number;
  activationCount: number;
  activationMessage?: string;
  instances: InstanceInfo[];
  product?: {
    id: string;
    name: string;
    digitalLink?: string;
  };
}

export interface VerifyLicenseResponse {
  success: boolean;
  license: LicenseInfo;
}

export interface ActivateLicenseResponse {
  success: boolean;
  instance: InstanceInfo;
}

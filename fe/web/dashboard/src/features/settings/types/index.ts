export interface UserProfileResponse {
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl: string;
  businessAvatarUrl?: string;
  storeName?: string;
  defaultCurrency?: string;
  id?: string;
  whopId?: string;
  lastLoginAt: string | null;
  lastLoginIp: string;
  lastLoginLocation: string;
  currentLoginAt: string | null;
  currentLoginIp: string;
  currentLoginLocation: string;
  businessTitle?: string;
  supportEmail?: string;
  statementDescriptor?: string;
  seoDescription?: string;
  subdomain?: string;
  websiteUrl?: string;
  adaptiveCurrency?: boolean;
  visaRDR?: boolean;
  rdrThreshold?: number;
  googleAnalyticsId?: string;
  googleTagManagerId?: string;
  notifyOnSuccess?: boolean;
  sendLicenseKeyEmail?: boolean;
  sendDigitalFileEmail?: boolean;
  notifyOnSubscriptionPlanChanged?: boolean;
  notifyOnSubscriptionSetToCancel?: boolean;
  notifyOnSubscriptionCancelled?: boolean;
  notifyOnRefundSuccessful?: boolean;
  notifyOnPaymentFailed?: boolean;
  notifyOnSubscriptionRenewalFailed?: boolean;
  notifyOnSubscriptionTrialEnding?: boolean;
  notifyOnSubscriptionPaused?: boolean;
  businesses?: {
    id: string;
    title: string;
    logoUrl: string;
    verified?: boolean;
    ownerUserId?: string;
  }[];
}

export interface Brand {
  id: string;
  name: string;
  supportEmail: string;
  websiteUrl: string;
  statementDescriptor: string;
  logoUrl: string;
  isPrimary: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CurrencyOption {
  label: string;
  value: string;
}

export interface AccountSettingsInitialData {
  user: UserProfileResponse;
}

export interface BusinessSettingsInitialData {
  user: UserProfileResponse;
  currencies: CurrencyOption[];
  brands: Brand[];
}

export interface CommunicationSettingsInitialData {
  user: UserProfileResponse;
}

export interface RecoverySettingsInitialData {
  user: UserProfileResponse;
}

export interface TeamMember {
  id: string;
  teamId: string;
  userId?: string;
  email: string;
  role: "owner" | "editor" | "viewer";
  status: "invited" | "active";
  invitedBy?: string;
  createdAt: string;
  user?: {
    firstName?: string;
    lastName?: string;
    avatarUrl?: string;
  };
}

export interface TeamSettingsInitialData {
  user: UserProfileResponse;
  teamMembers: TeamMember[];
  activeBusinessId: string | null;
}



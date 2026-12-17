import type { ReactNode } from "react";

export interface CountryRaw {
  name: {
    common: string;
  };
  cca2: string;
  flags: {
    png: string;
    svg: string;
    alt?: string;
  };
}

export interface CountryOption {
  value: string;
  searchLabel: string;
  label: ReactNode;
}

export interface OnboardingForm {
  businessType: string;
  storeName: string;
  websiteUrl: string;
  category: string;
  location: string;
  referralSource: string;
  onboardingNote: string;
}

export interface OnboardingSubmitPayload extends OnboardingForm {
  subdomain: string;
}

export interface SocialLink {
    platform: string;
    url: string;
}

export interface CommunityPost {
    id: string;
    title: string;
    content: string;
    imageUrl?: string | null;
    likesCount: number;
    sharesCount?: number;
    createdAt: string;
    report?: {
        reportsCount: number;
        reporterIds: string[];
    } | null;
}

export interface StoreProduct {
    id: string;
    title: string;
    name?: string;
    type: string;
    basePrice: number;
    price?: number;
    currency?: string;
    isListed: boolean;
    imageUrl?: string | null;
    image_url?: string | null;
    discount?: number | null;
    pricingType?: 'one_time' | 'recurring' | string | null;
    billingPeriod?: number | null;
    expirationDays?: number | null;
    description?: string | null;
}

export interface StoreConfig {
    theme: {
        bannerImage?: string | null;
        avatarImage?: string | null;
        [key: string]: any;
    };
    content: {
        nav?: {
            storeName?: string;
        };
        hero?: {
            subtitle?: string;
        };
        [key: string]: any;
    };
    hiddenProducts: string[];
}

export interface StoreThemeData {
    storePage?: {
        config?: StoreConfig;
        avatarUrl?: string | null;
        bannerUrl?: string | null;
        faviconUrl?: string | null;
        storeName?: string | null;
    };
    config?: StoreConfig;
    avatarUrl?: string | null;
    bannerUrl?: string | null;
}

export interface MerchantSettings {
    storeName: string;
    subdomain: string;
    pageTitle: string;
    seoDescription: string;
    seoImage: string;
    faviconUrl: string;
    googleAnalyticsId: string;
    googleTagManagerId: string;
    metaPixelId: string;
    defaultCurrency: string;
    logoUrl?: string;
    avatarUrl?: string;
    socialLinks: SocialLink[];
}

export interface CustomerUser {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    avatarUrl: string | null;
    businessPlan?: string | null;
    businessTitle?: string | null;
}

export interface ChatSession {
    id: string;
    content: string;
    senderId: string;
    senderType: "CUSTOMER" | "MERCHANT";
    businessId: string;
    customerId: string;
    createdAt: string;
    customer?: CustomerUser;
    ticket?: {
        id: string;
        status: string;
    } | null;
}

export interface ChatMessage {
    id: string;
    content: string;
    senderId: string;
    senderType: "CUSTOMER" | "MERCHANT";
    businessId: string;
    customerId: string;
    createdAt: string;
}


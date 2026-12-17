import { z } from "zod";

export const StoreConfigSchema = z.object({
    config: z.any(),
    avatarUrl: z.string().nullable().optional(),
    bannerUrl: z.string().nullable().optional(),
});

export const MerchantSettingsSchema = z.object({
    storeName: z.string().min(1),
    subdomain: z.string().min(1),
    pageTitle: z.string().optional(),
    seoDescription: z.string().optional(),
    seoImage: z.string().optional(),
    faviconUrl: z.string().optional(),
    googleAnalyticsId: z.string().optional(),
    googleTagManagerId: z.string().optional(),
    metaPixelId: z.string().optional(),
    defaultCurrency: z.string().default("USD"),
    logoUrl: z.string().optional(),
});

export const CreatePostSchema = z.object({
    title: z.string().min(1),
    content: z.string().min(1),
    imageUrl: z.string().nullable().optional(),
});

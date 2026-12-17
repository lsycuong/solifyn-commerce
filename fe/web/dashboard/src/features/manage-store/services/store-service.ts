import { apiFetch } from "@/lib/api";
import { 
    CommunityPost, 
    MerchantSettings, 
    StoreProduct, 
    StoreThemeData 
} from "../types";

export async function fetchStoreTheme(): Promise<StoreThemeData> {
    const res = await apiFetch("/user/my-theme");
    return res;
}

export async function fetchCommunityPosts(): Promise<CommunityPost[]> {
    const res = await apiFetch("/community/posts");
    return res || [];
}

export async function fetchMerchantSettings(): Promise<MerchantSettings> {
    const res = await apiFetch("/user/settings");
    return res;
}

export async function fetchProducts(): Promise<StoreProduct[]> {
    const res = await apiFetch("/products");
    return res || [];
}

export async function fetchSupportedCurrencies(): Promise<string[]> {
    const res = await apiFetch("/checkout/supported-currencies");
    return res || [];
}

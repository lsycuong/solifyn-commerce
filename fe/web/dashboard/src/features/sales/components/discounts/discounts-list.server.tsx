import { apiFetch, isRedirectError } from "@/lib/api-server";
import { DiscountsListClient } from "./discounts-list.client";
import { IDiscount } from "../../types/discount";

export async function DiscountsListServer({ locale }: { locale: string }) {
    let discounts: IDiscount[] = [];
    let total = 0;

    try {
        const response = await apiFetch("/discounts");
        discounts = response?.items || response || [];
        total = response?.total || discounts.length;
    } catch (error: any) {
        if (isRedirectError(error)) throw error;
        console.error("[DiscountsListServer] Failed to fetch data:", error);
    }

    return (
        <DiscountsListClient
            initialDiscounts={discounts}
            initialTotal={total}
            locale={locale}
        />
    );
}

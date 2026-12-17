import { apiFetch, isRedirectError } from "@/lib/api-server";
import { RefundsListClient } from "./refunds-list.client";
import { IRefund } from "../../types";

export async function RefundsListServer({ locale }: { locale: string }) {
    let refunds: IRefund[] = [];
    let totalCount = 0;

    try {
        const res = await apiFetch("/refunds?pageNumber=1&pageSize=10");
        refunds = res.body?.items || res.items || [];
        totalCount = res.body?.total_count || res.total_count || 0;
    } catch (error: any) {
        if (isRedirectError(error)) throw error;
        console.error("[RefundsListServer] Failed to fetch data:", error);
    }

    return (
        <RefundsListClient
            initialRefunds={refunds}
            initialTotalCount={totalCount}
            locale={locale}
        />
    );
}

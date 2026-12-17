import { apiFetch, isRedirectError } from "@/lib/api-server";
import { RefundRequestsListClient } from "./refund-requests-list.client";

export async function RefundRequestsListServer({ locale }: { locale: string }) {
    let refundRequests: any[] = [];

    try {
        refundRequests = await apiFetch("/refund-requests") as any[];
    } catch (error: any) {
        if (isRedirectError(error)) throw error;
        console.error("[RefundRequestsListServer] Failed to fetch refund requests:", error);
    }

    return (
        <RefundRequestsListClient
            initialRequests={refundRequests}
            locale={locale}
        />
    );
}

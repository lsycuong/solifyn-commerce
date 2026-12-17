import { apiFetch, isRedirectError } from "@/lib/api-server";
import { PaymentsListClient } from "./payments-list.client";
import { IPayment } from "../../types";

export async function PaymentsListServer({ locale }: { locale: string }) {
    let payments: IPayment[] = [];
    let totalCount = 0;

    try {
        const res = await apiFetch("/payments?pageNumber=1&pageSize=10");
        payments = res.body?.items || res.items || [];
        totalCount = res.body?.total_count || res.total_count || 0;
    } catch (error: any) {
        if (isRedirectError(error)) throw error;
        console.error("[PaymentsListServer] Failed to fetch data:", error);
    }

    return (
        <PaymentsListClient
            initialPayments={payments}
            initialTotalCount={totalCount}
            locale={locale}
        />
    );
}

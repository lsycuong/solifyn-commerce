import { apiFetch, isRedirectError } from "@/lib/api-server";
import { DisputesListClient } from "./disputes-list.client";
import { IDispute } from "../../types";

export async function DisputesListServer({ locale }: { locale: string }) {
    let disputes: IDispute[] = [];
    let alerts: IDispute[] = [];

    try {
        const disputeRes = await apiFetch("/transactions/disputes?type=dispute");
        disputes = disputeRes.data || [];

        const alertRes = await apiFetch("/transactions/disputes?type=alert");
        alerts = alertRes.data || [];
    } catch (error: any) {
        if (isRedirectError(error)) throw error;
        console.error("[DisputesListServer] Failed to fetch data:", error);
    }

    return (
        <DisputesListClient
            initialDisputes={disputes}
            initialAlerts={alerts}
            locale={locale}
        />
    );
}

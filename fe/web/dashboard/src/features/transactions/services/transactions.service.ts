import { apiFetch } from "@/lib/api";
import { 
    IPaymentsResponse, 
    IRefundsResponse, 
    IDisputesResponse,
    IPayment
} from "../types";

export const TransactionsService = {
    // Payments
    async getPayments(params: URLSearchParams): Promise<IPaymentsResponse> {
        const res = await apiFetch(`/payments?${params.toString()}`);
        return {
            items: res.body?.items || res.items || [],
            total_count: res.body?.total_count || res.total_count || 0
        };
    },

    async getPaymentDetails(id: string): Promise<IPayment> {
        return apiFetch(`/payments/${id}`);
    },

    async getPaymentLedger(id: string): Promise<{ items: any[] }> {
        return apiFetch(`/payments/${id}/ledger`);
    },

    // Refunds
    async getRefunds(params: URLSearchParams): Promise<IRefundsResponse> {
        const res = await apiFetch(`/refunds?${params.toString()}`);
        return {
            items: res.body?.items || res.items || [],
            total_count: res.body?.total_count || res.total_count || 0
        };
    },

    async getRefundDetails(id: string): Promise<any> {
        return apiFetch(`/refunds/${id}`);
    },

    // Disputes
    async getDisputes(params: URLSearchParams): Promise<IDisputesResponse> {
        const res = await apiFetch(`/disputes?${params.toString()}`);
        return {
            items: res.body?.items || res.items || res.data || [],
            total_count: res.body?.total_count || res.total_count || res.meta?.total || 0
        };
    },

    // Actions
    async buildReport(params: URLSearchParams): Promise<any> {
        return apiFetch(`/payments/report?${params.toString()}`, {
            method: 'GET',
            responseType: 'text'
        });
    }
};

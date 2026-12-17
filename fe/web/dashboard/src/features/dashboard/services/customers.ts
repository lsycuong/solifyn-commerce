import { apiFetch } from "@/lib/api";

export async function fetchAllCustomersSummary(timeframe?: string, productType?: string, start?: string, end?: string) {
    const params = new URLSearchParams();
    if (timeframe) params.append('timeframe', timeframe);
    if (productType && productType !== 'all') params.append('product_type', productType);
    if (timeframe === 'custom' && start) params.append('start', start);
    if (timeframe === 'custom' && end) params.append('end', end);
    const queryString = params.toString();
    const res = await apiFetch(`/payments/customers-summary${queryString ? `?${queryString}` : ''}`);
    return res.body || res;
}

import { apiFetch } from "@/lib/api";
import { Product } from "../types/products";
import { IPaymentsResponse } from "@/features/transactions/types";

export async function fetchProduct(id: string): Promise<Product> {
    const res = await apiFetch(`/products/${id}`);
    return res?.body || res;
}

export async function fetchPayments(whopProductId: string, options: {
    page: number,
    pageSize: number,
    status: string
}): Promise<IPaymentsResponse> {
    let url = `/payments?product_id=${whopProductId}&pageSize=${options.pageSize}&pageNumber=${options.page}`;
    if (options.status !== 'all') {
        url += `&status=${options.status}`;
    }
    const res = await apiFetch(url);
    return res.body || res;
}

export async function fetchProductCustomersSummary(whopProductId: string) {
    const res = await apiFetch(`/payments/customers-summary?product_id=${whopProductId}`);
    return res.body || res;
}

export async function fetchProductDiscountsSummary(whopProductId: string) {
    const res = await apiFetch(`/payments/discounts-summary?product_id=${whopProductId}`);
    return res.body || res;
}

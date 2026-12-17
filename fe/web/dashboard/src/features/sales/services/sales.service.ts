import { apiFetch } from "@/lib/api";
import { ILicense, ILicenseFilters } from "../types/license";
import { ICustomer, ICustomersResponse } from "../types/customer";
import { IDiscount, IDiscountsResponse } from "../types/discount";

export const SalesService = {
    // Licenses
    async getLicenses(): Promise<ILicense[]> {
        return apiFetch("/licenses");
    },

    async toggleLicense(id: string): Promise<ILicense> {
        return apiFetch(`/licenses/${id}/toggle`, { method: "POST" });
    },

    async createLicense(data: Partial<ILicense>): Promise<ILicense> {
        return apiFetch("/licenses", {
            method: "POST",
            body: JSON.stringify(data)
        });
    },

    async getLicenseDetails(id: string): Promise<ILicense> {
        return apiFetch(`/licenses/${id}`);
    },

    async deleteLicenseInstance(instanceId: string): Promise<void> {
        return apiFetch(`/licenses/instances/${instanceId}`, { method: 'DELETE' });
    },

    // Customers
    async getCustomers(params?: URLSearchParams): Promise<ICustomersResponse> {
        const query = params ? `?${params.toString()}` : '';
        return apiFetch(`/customers${query}`);
    },

    async createCustomer(data: { email: string; name: string; phone?: string }): Promise<ICustomer> {
        return apiFetch("/customers", {
            method: "POST",
            body: JSON.stringify(data)
        });
    },

    async getCustomerDetails(id: string): Promise<ICustomer> {
        return apiFetch(`/customers/${id}`);
    },

    // Discounts
    async getDiscounts(): Promise<IDiscountsResponse> {
        return apiFetch("/discounts");
    },

    async deleteDiscount(id: string): Promise<void> {
        return apiFetch(`/discounts/${id}`, { method: "DELETE" });
    },

    async getDiscountDetails(id: string): Promise<IDiscount> {
        // Fallback to filtering if specific endpoint doesn't exist, 
        // but trying specific one first as per standard REST
        try {
            return await apiFetch(`/discounts/${id}`);
        } catch (e) {
            const res = await this.getDiscounts();
            const item = res.items.find(d => (d as any).id === id || d.discount_id === id);
            if (!item) throw new Error("Discount not found");
            return item;
        }
    },

    // Entitlements
    async getEntitlements(params?: URLSearchParams): Promise<any[]> {
        const query = params ? `?${params.toString()}` : '';
        return apiFetch(`/entitlement-grants${query}`);
    },

    async retryEntitlement(id: string): Promise<any> {
        return apiFetch(`/entitlement-grants/${id}/retry`, { method: "POST" });
    },

    async revokeEntitlement(id: string): Promise<any> {
        return apiFetch(`/entitlement-grants/${id}/revoke`, { method: "POST" });
    },

    // Independent Entitlement Configuration CRUD
    async getIndependentEntitlements(): Promise<any[]> {
        return apiFetch('/entitlements');
    },

    async getIndependentEntitlement(id: string): Promise<any> {
        return apiFetch(`/entitlements/${id}`);
    },

    async createIndependentEntitlement(data: any): Promise<any> {
        return apiFetch('/entitlements', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    },

    async updateIndependentEntitlement(id: string, data: any): Promise<any> {
        return apiFetch(`/entitlements/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(data),
        });
    },

    async deleteIndependentEntitlement(id: string): Promise<any> {
        return apiFetch(`/entitlements/${id}`, {
            method: 'DELETE',
        });
    }
};

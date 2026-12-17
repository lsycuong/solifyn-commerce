import { apiFetch, isRedirectError } from "@/lib/api-server";
import { LicensesListClient } from "./licenses-list.client";
import { ILicense } from "../../types/license";
import { ICustomer } from "../../types/customer";

export async function LicensesListServer({ locale }: { locale: string }) {
    let licenses: ILicense[] = [];
    let products: any[] = [];
    let customers: ICustomer[] = [];

    try {
        const [licensesRes, productsRes, customersRes] = await Promise.all([
            apiFetch("/licenses"),
            apiFetch("/products"),
            apiFetch("/customers")
        ]);

        licenses = licensesRes || [];
        products = productsRes?.items || productsRes || [];
        customers = customersRes?.items || customersRes || [];
    } catch (error: any) {
        if (isRedirectError(error)) throw error;
        console.error("[LicensesListServer] Failed to fetch data:", error);
    }

    return (
        <LicensesListClient
            initialLicenses={licenses}
            initialProducts={products}
            initialCustomers={customers}
            locale={locale}
        />
    );
}

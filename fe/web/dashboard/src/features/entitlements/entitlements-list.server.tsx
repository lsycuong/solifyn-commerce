import { apiFetch, isRedirectError } from "@/lib/api-server";
import { EntitlementsListClient } from "./entitlements-list.client";
import { ICustomer } from "@/features/sales/types/customer";

export async function EntitlementsListServer({ locale }: { locale: string }) {
  let entitlements: any[] = [];
  let products: any[] = [];
  let customers: ICustomer[] = [];

  try {
    const [entitlementsRes, productsRes, customersRes] = await Promise.all([
      apiFetch("/entitlements"),
      apiFetch("/products"),
      apiFetch("/customers"),
    ]);

    entitlements = entitlementsRes || [];
    products = productsRes || [];
    customers = customersRes?.items || customersRes || [];
  } catch (error: any) {
    if (isRedirectError(error)) throw error;
    console.error("[EntitlementsListServer] Failed to fetch data:", error);
  }

  return (
    <EntitlementsListClient
      initialEntitlements={entitlements}
      initialProducts={products}
      initialCustomers={customers}
      locale={locale}
    />
  );
}

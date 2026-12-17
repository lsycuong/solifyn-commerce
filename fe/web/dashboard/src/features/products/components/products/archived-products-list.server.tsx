import { apiFetch, isRedirectError } from "@/lib/api-server";
import { ArchivedProductsTable } from "./archived-products-table.client";

export async function ArchivedProductsList() {
  let products = [];
  try {
    products = await apiFetch("/products/archived");
  } catch (error: any) {
    if (isRedirectError(error)) throw error;
    console.error("Failed to fetch archived products on server:", error);
  }

  return <ArchivedProductsTable initialProducts={products} />;
}

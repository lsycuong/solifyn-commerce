import { apiFetch, isRedirectError } from "@/lib/api-server";
import { ProductsTable } from "./products-table.client";
import { Product } from "../../types/products";

export async function ProductsList({ locale }: { locale: string }) {
  let products: Product[] = [];

  try {
    const response = await apiFetch("/products");
    products = response.items || response || [];
  } catch (error: any) {
    if (isRedirectError(error)) throw error;
    console.error("Failed to fetch products on server:", error);
  }

  return (
    <ProductsTable
      initialProducts={products}
      locale={locale}
    />
  );
}

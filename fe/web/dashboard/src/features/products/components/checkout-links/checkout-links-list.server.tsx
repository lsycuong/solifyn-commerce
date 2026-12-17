import { apiFetch, isRedirectError } from "@/lib/api-server";
import { CheckoutLinksTable } from "./checkout-links-table.client";

export async function CheckoutLinksList() {
  let links = [];
  let products = [];
  let collections = [];
  
  try {
    const [linksData, productsData, collectionsData] = await Promise.all([
      apiFetch("/checkout-links"),
      apiFetch("/products"),
      apiFetch("/collections")
    ]);
    links = linksData || [];
    products = productsData || [];
    collections = collectionsData || [];
  } catch (error: any) {
    if (isRedirectError(error)) throw error;
    console.error("Failed to fetch checkout links on server:", error);
  }

  return (
    <CheckoutLinksTable 
      initialLinks={links} 
      initialProducts={products} 
      initialCollections={collections} 
    />
  );
}

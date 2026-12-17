import { apiFetch } from "@/lib/api";

export async function fetchRetention(productId?: string, productType?: string) {
  const params = new URLSearchParams();
  if (productId && productId !== 'all') {
    params.append("product_id", productId);
  }
  if (productType && productType !== 'all') {
    params.append("product_type", productType);
  }

  return apiFetch(`/payments/retention?${params.toString()}`);
}

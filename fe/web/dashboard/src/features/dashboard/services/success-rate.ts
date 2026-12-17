import { apiFetch } from "@/lib/api";

export async function fetchSuccessRate(productId?: string, productType?: string, timeframe?: string, start?: string, end?: string) {
  const params = new URLSearchParams();
  if (productId && productId !== 'all') {
    params.append("product_id", productId);
  }
  if (productType && productType !== 'all') {
    params.append("product_type", productType);
  }
  if (timeframe) {
    params.append("timeframe", timeframe);
  }
  if (timeframe === 'custom' && start) {
    params.append("start", start);
  }
  if (timeframe === 'custom' && end) {
    params.append("end", end);
  }

  return apiFetch(`/payments/success-rate?${params.toString()}`);
}

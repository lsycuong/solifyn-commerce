import { apiFetch, isRedirectError } from "@/lib/api-server";
import ProductDetailClient from "./product-detail.client";
import { Product, ProductDetailInitialData } from "../../types/products";
import { IPaymentsResponse } from "@/features/transactions/types";

interface ProductDetailProps {
  productId: string;
  locale: string;
  searchParams: { [key: string]: string | string[] | undefined };
}

export async function ProductDetail({ productId, locale, searchParams }: ProductDetailProps) {
  const pageNumber = parseInt(searchParams.page as string || "1");
  const pageSize = parseInt(searchParams.page_size as string || "10");
  const status = searchParams.status as string || "all";

  // 1. Fetch product details
  const prodRes = await apiFetch(`/products/${productId}`);
  const product: Product = prodRes?.body || prodRes;

  // 2. Fetch initial payments if whopId is available
  let payments: IPaymentsResponse = { items: [], total_count: 0 };

  const paymentIdentifier = product?.id;

  if (paymentIdentifier) {
    let payUrl = `/payments?product_id=${paymentIdentifier}&pageSize=${pageSize}&pageNumber=${pageNumber}`;
    if (status !== 'all') {
      payUrl += `&status=${status}`;
    }

    try {
      const payRes = await apiFetch(payUrl);
      payments = payRes.body || payRes;
    } catch (error: any) {
      if (isRedirectError(error)) throw error;
      console.error("[ProductDetail Server] Failed to fetch initial payments:", error);
    }
  }

  const initialData: ProductDetailInitialData = {
    product,
    payments
  };

  return (
    <ProductDetailClient
      productId={productId}
      locale={locale}
      initialData={initialData}
    />
  );
}

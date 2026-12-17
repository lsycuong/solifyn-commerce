import { notFound } from "next/navigation";
import StorefrontRenderer from "../StorefrontRenderer";
import ProductDetailTemplate from "../ProductDetailTemplate";
import { cookies } from "next/headers";
import { AuthCallbackClient } from "@/components/AuthCallbackClient";

/**
 * Catch-all Storefront Page — [[...path]]
 *
 * Handles the marketplace view or product details for a specific merchant subdomain.
 */

async function fetchMerchantData(subdomain: string) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
    const res = await fetch(`${apiUrl}/user/theme/${subdomain}`, {
      next: { revalidate: 1, tags: [`user-${subdomain}`] }
    });
    
    if (!res.ok) {
      if (res.status === 404) return null;
      throw new Error(`Failed to fetch merchant data: ${res.statusText}`);
    }
    return res.json();
  } catch (error) {
    console.error(`[StorefrontFetch] Error fetching merchant ${subdomain}:`, error);
    return null;
  }
}

async function fetchMerchantProducts(subdomain: string) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
    const res = await fetch(`${apiUrl}/products/public/${subdomain}`, {
      next: { revalidate: 1, tags: [`products-${subdomain}`] }
    });
    if (!res.ok) return [];
    return res.json();
  } catch (error) {
    console.error(`[StorefrontFetch] Error fetching products for ${subdomain}:`, error);
    return [];
  }
}

async function fetchProductData(productId: string) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
    const res = await fetch(`${apiUrl}/products/details/${productId}`, {
      next: { revalidate: 1, tags: [`product-${productId}`] }
    });
    if (!res.ok) return null;
    return res.json();
  } catch (error) {
    console.error(`[StorefrontFetch] Error fetching product details for ${productId}:`, error);
    return null;
  }
}

export default async function StorefrontCatchAllPage({
  params,
}: {
  params: Promise<{ subdomain: string; locale: string; path?: string[] }>;
}) {
  const { subdomain, path } = await params;
  const pathArray = path || [];

  console.log(`[MarketplacePage] Route path detected: ${JSON.stringify(pathArray)}`);

  // Detect Auth Callback routing: /auth/callback
  if (pathArray[0] === "auth" && pathArray[1] === "callback") {
    const cookieStore = await cookies();
    const token = cookieStore.get("customer_token")?.value || null;
    return <AuthCallbackClient serverToken={token} />;
  }

  // Detect product details routing: /product/[productId]
  if (pathArray[0] === "product" && pathArray[1]) {
    const productId = pathArray[1];
    const [merchant, product] = await Promise.all([
      fetchMerchantData(subdomain),
      fetchProductData(productId),
    ]);

    if (!merchant || !product) {
      notFound();
    }

    return (
      <main className="w-full min-h-screen bg-zinc-950">
        <ProductDetailTemplate
          merchant={merchant}
          product={product}
        />
      </main>
    );
  }

  // Fallback to store home page
  const [merchant, products] = await Promise.all([
    fetchMerchantData(subdomain),
    fetchMerchantProducts(subdomain),
  ]);

  if (!merchant) {
    notFound();
  }

  const initialConfig = merchant.storePage?.config || merchant.config || {};

  return (
    <main className="w-full min-h-screen bg-zinc-950">
      <StorefrontRenderer
        subdomain={subdomain}
        initialConfig={initialConfig}
        products={products}
        merchantId={merchant.id}
        merchant={merchant}
      />
    </main>
  );
}

import { CheckoutPageContainer } from "@/features/checkout/components/checkout-page-container.server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/Skeleton";

export default async function CheckoutLinkRedirectPage({
  params,
  searchParams
}: {
  params: { locale: string },
  searchParams: { id?: string }
}) {
  const sp = await searchParams;
  const { id } = sp;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL_LIVE || 'http://localhost:8000';

  if (!id) {
    redirect('/');
  }

  const suspenseWrapper = (children: React.ReactNode) => (
    <Suspense fallback={<div className="min-h-screen bg-white dark:bg-zinc-950 flex items-center justify-center"><Skeleton className="w-96 h-64 rounded-xl" /></div>}>
      {children}
    </Suspense>
  );

  // 1. Try to resolve as a CheckoutLink
  const linkRes = await fetch(`${apiUrl}/checkout-links/${id}`, { cache: 'no-store' });

  if (linkRes.ok) {
    const linkData = await linkRes.json();
    const item = linkData.product || linkData.collection;
    const itemId = linkData.productId || linkData.collectionId;

    if (itemId && item) {
      return suspenseWrapper(
        <CheckoutPageContainer
          id={itemId}
          isTestRoute={false}
          searchParams={{ ...sp, checkout_link: id } as any}
        />
      );
    }
  }

  // 2. Try to resolve as a Product/Collection ID (Fallback)
  const productRes = await fetch(`${apiUrl}/products/details/${id}`, { cache: 'no-store' });
  if (productRes.ok) {
    return suspenseWrapper(
      <CheckoutPageContainer
        id={id}
        isTestRoute={false}
        searchParams={sp as any}
      />
    );
  }

  const collectionRes = await fetch(`${apiUrl}/collections/${id}`, { cache: 'no-store' });
  if (collectionRes.ok) {
    return suspenseWrapper(
      <CheckoutPageContainer
        id={id}
        isTestRoute={false}
        searchParams={sp as any}
      />
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-xl  text-zinc-900 dark:text-zinc-200">Link not found</h1>
        <p className="text-zinc-600 dark:text-zinc-300 mt-2">This checkout link may have been deleted or is incorrect.</p>
      </div>
    </div>
  );
}

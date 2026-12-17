import { CheckoutPageContainer } from "@/features/checkout/components/checkout-page-container.server";
import { Suspense } from "react";
import CheckoutSkeleton from "@/features/checkout/components/checkout-skeleton.client";

export default async function CheckoutPage({
  params,
  searchParams
}: {
  params: Promise<{ id: string, locale: string }>,
  searchParams: Promise<any>
}) {
  const { id } = await params;
  const resolvedSearchParams = await searchParams;
  
  return (
    <Suspense fallback={<CheckoutSkeleton />}>
      <CheckoutPageContainer 
        id={id} 
        isTestRoute={false} 
        searchParams={resolvedSearchParams} 
      />
    </Suspense>
  );
}

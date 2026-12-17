import { setRequestLocale } from "next-intl/server";
import { MarketplaceContainer } from "@/features/affiliate/components/marketplace/marketplace-container.server";
import { MarketplaceSkeleton } from "@/features/affiliate/components/marketplace/marketplace-skeleton.server";
import { Suspense } from "react";

export async function generateMetadata() {
  return {
    title: "Marketplace | Solifyn",
  };
}

export default async function MarketplacePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="pb-20 pt-6 max-w-8xl mx-auto">
      <Suspense fallback={<MarketplaceSkeleton />}>
        <MarketplaceContainer />
      </Suspense>
    </div>
  );
}


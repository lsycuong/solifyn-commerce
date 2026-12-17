import { setRequestLocale } from "next-intl/server";
import { MyEarningsContainer } from "@/features/affiliate/components/earnings/my-earnings-container.server";
import { EarningsSkeleton } from "@/features/affiliate/components/earnings/earnings-skeleton.server";
import { Suspense } from "react";

export async function generateMetadata() {
  return {
    title: "My Affiliate Earnings | Solifyn",
  };
}

export default async function MyEarningsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const resolvedSearchParams = await searchParams;

  return (
    <div className="pb-20 pt-6 max-w-8xl mx-auto">
      <Suspense fallback={<EarningsSkeleton />}>
        <MyEarningsContainer searchParams={resolvedSearchParams} locale={locale} />
      </Suspense>
    </div>
  );
}


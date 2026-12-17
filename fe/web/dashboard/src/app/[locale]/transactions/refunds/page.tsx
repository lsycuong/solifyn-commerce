import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { RefundsListServer } from "@/features/transactions/components/refunds/refunds-list.server";
import { RefundsSkeleton } from "@/features/transactions/components/refunds/refunds-skeleton";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata.refunds' });
  return {
    title: t('title'),
    description: t('description')
  };
}

export default async function RefundsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  
  return (
    <Suspense fallback={<RefundsSkeleton />}>
      <RefundsListServer locale={locale} />
    </Suspense>
  );
}

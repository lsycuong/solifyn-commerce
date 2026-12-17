import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { SubscriptionsListServer } from "@/features/sales/components/subscriptions/subscriptions-list.server";
import { TableSkeleton } from "@/components/ui/Skeleton";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata.subscriptions' });
  return {
    title: t('title'),
    description: t('description')
  };
}

export default async function SubscriptionsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  
  return (
    <Suspense fallback={<TableSkeleton rows={10} cols={8} />}>
      <SubscriptionsListServer locale={locale} />
    </Suspense>
  );
}

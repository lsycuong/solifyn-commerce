import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { DiscountsListServer } from "@/features/sales/components/discounts/discounts-list.server";
import { TableSkeleton } from "@/components/ui/Skeleton";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata.discounts' });
  return {
    title: t('title'),
    description: t('description')
  };
}

export default async function DiscountsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  
  return (
    <Suspense fallback={<TableSkeleton rows={10} cols={6} />}>
      <DiscountsListServer locale={locale} />
    </Suspense>
  );
}

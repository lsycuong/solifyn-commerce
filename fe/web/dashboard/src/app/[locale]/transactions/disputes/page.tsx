import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { DisputesListServer } from "@/features/transactions/components/disputes/disputes-list.server";
import { TableSkeleton } from "@/components/ui/Skeleton";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata.disputes' });
  return {
    title: t('title'),
    description: t('description')
  };
}

export default async function DisputesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  
  return (
    <Suspense fallback={<TableSkeleton rows={10} cols={5} />}>
      <DisputesListServer locale={locale} />
    </Suspense>
  );
}

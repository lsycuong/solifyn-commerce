import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { CustomersListServer } from "@/features/sales/components/customers/customers-list.server";
import { CustomersSkeleton } from "@/features/sales/components/customers/customers-skeleton";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata.customers' });
  return {
    title: t('title'),
    description: t('description')
  };
}

export default async function CustomersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  
  return (
    <Suspense fallback={<CustomersSkeleton />}>
      <CustomersListServer locale={locale} />
    </Suspense>
  );
}

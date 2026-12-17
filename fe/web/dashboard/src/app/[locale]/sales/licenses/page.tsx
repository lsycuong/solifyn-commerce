import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { LicensesListServer } from "@/features/sales/components/licenses/licenses-list.server";
import { LicensesSkeleton } from "@/features/sales/components/licenses/licenses-skeleton";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata.licenses' });
  return {
    title: t('title'),
    description: t('description')
  };
}

export default async function LicensesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  
  return (
    <Suspense fallback={<LicensesSkeleton />}>
      <LicensesListServer locale={locale} />
    </Suspense>
  );
}

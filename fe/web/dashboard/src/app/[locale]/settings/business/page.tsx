import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import BusinessSettings from "@/features/settings/components/business/business-settings.server";
import { BusinessSettingsSkeleton } from "@/features/settings/skeletons/business-skeleton";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata.settings' });
  return {
    title: `Business Settings | Solifyn`,
    description: t('description')
  };
}

export default async function BusinessSettingsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  
  return (
    <Suspense fallback={<BusinessSettingsSkeleton />}>
      <BusinessSettings locale={locale} />
    </Suspense>
  );
}


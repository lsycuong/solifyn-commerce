import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import CommunicationSettings from "@/features/settings/components/communication/communication-settings.server";
import { CommunicationSettingsSkeleton } from "@/features/settings/skeletons/communication-skeleton";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata.settings' });
  return {
    title: `Communication Settings | Solifyn`,
    description: t('description')
  };
}

export default async function CommunicationPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  
  return (
    <Suspense fallback={<CommunicationSettingsSkeleton />}>
      <CommunicationSettings locale={locale} />
    </Suspense>
  );
}


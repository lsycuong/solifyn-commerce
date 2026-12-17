import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import TeamSettings from "@/features/settings/components/team/team-settings.server";
import { TeamSettingsSkeleton } from "@/features/settings/skeletons/team-skeleton";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata.settings' });
  return {
    title: `Team Settings | Solifyn`,
    description: t('description')
  };
}

export default async function TeamSettingsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  
  return (
    <Suspense fallback={<TeamSettingsSkeleton />}>
      <TeamSettings locale={locale} />
    </Suspense>
  );
}


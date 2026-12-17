import { Suspense } from "react";
import RecoverySettings from "@/features/settings/components/recovery/recovery-settings.server";
import { RecoverySettingsSkeleton } from "@/features/settings/skeletons/recovery-skeleton";

export async function generateMetadata() {
  return {
    title: `Recovery Settings | Solifyn`,
    description: `Manage payment recovery and dunning settings.`
  };
}

export default async function RecoveryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  
  return (
    <Suspense fallback={<RecoverySettingsSkeleton />}>
      <RecoverySettings locale={locale} />
    </Suspense>
  );
}


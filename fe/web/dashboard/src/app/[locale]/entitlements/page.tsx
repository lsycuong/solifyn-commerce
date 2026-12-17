import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { EntitlementsListServer } from "@/features/entitlements/entitlements-list.server";
import { EntitlementsSkeleton } from "@/features/entitlements/entitlements-skeleton";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  try {
    const t = await getTranslations({ locale, namespace: 'Metadata.entitlements' });
    return {
      title: t('title'),
      description: t('description')
    };
  } catch {
    return {
      title: "Access Entitlements - Solifyn Dashboard",
      description: "Manage product integration grants and delivery status."
    };
  }
}

export default async function EntitlementsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;

  return (
    <Suspense fallback={<EntitlementsSkeleton />}>
      <EntitlementsListServer locale={locale} />
    </Suspense>
  );
}

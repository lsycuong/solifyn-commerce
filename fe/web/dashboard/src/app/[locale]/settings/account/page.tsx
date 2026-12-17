import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import AccountSettings from "@/features/settings/components/account/account-settings.server";
import { AccountSettingsSkeleton } from "@/features/settings/skeletons/account-skeleton";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata.settings' });
  return {
    title: t('title'),
    description: t('description')
  };
}

export default async function AccountSettingsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  
  return (
    <Suspense fallback={<AccountSettingsSkeleton />}>
      <AccountSettings locale={locale} />
    </Suspense>
  );
}
import { getTranslations } from "next-intl/server";
import { OnboardingServer } from "@/features/onboarding/components/onboarding.server";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata.onboarding' });
  return {
    title: t('title'),
    description: t('description')
  };
}

export default async function OnboardingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <OnboardingServer locale={locale} />;
}


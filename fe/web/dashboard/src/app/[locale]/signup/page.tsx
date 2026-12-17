import { getTranslations } from "next-intl/server";
import SignupServer from "@/features/auth/components/signup.server";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata.register' });
  return {
    title: t('title'),
    description: t('description')
  };
}

export default async function SignupPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <SignupServer locale={locale} />;
}


import { getTranslations } from "next-intl/server";
import SigninServer from "@/features/auth/components/signin.server";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata.login' });
  return {
    title: t('title'),
    description: t('description')
  };
}

export default async function SigninPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <SigninServer locale={locale} />;
}


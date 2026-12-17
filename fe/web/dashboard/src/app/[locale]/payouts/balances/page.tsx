import { getTranslations } from "next-intl/server";
import { BalancesView } from "@/features/payouts/components/balances/balances-view.server";
import { setRequestLocale } from 'next-intl/server';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata.balances' });
  return {
    title: t('title'),
    description: t('description')
  };
}

export default async function BalancesPage({ 
  params,
  searchParams 
}: { 
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  const resolvedSearchParams = await searchParams;
  setRequestLocale(locale);

  return <BalancesView searchParams={resolvedSearchParams} />;
}

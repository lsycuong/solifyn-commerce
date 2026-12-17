import { PayoutsView } from '@/features/payouts/components/payouts/payouts-view.server';
import { setRequestLocale } from 'next-intl/server';

export default async function PayoutsPage({
  params
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  
  return <PayoutsView locale={locale} />;
}

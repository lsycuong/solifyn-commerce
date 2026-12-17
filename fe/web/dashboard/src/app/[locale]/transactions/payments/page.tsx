import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { PaymentsListServer } from "@/features/transactions/components/payments/payments-list.server";
import { PaymentsSkeleton } from "@/features/transactions/components/payments/payments-skeleton";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata.payments' });
  return {
    title: t('title'),
    description: t('description')
  };
}

export default async function PaymentsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  
  return (
    <Suspense fallback={<PaymentsSkeleton />}>
      <PaymentsListServer locale={locale} />
    </Suspense>
  );
}

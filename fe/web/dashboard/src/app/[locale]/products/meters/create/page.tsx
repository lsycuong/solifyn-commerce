import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import LiveModeGuard from "@/components/auth/LiveModeGuard";
import { MeterCreateServer } from "@/features/products/components/meters/meter-create.server";
import { MeterFormSkeleton } from "@/features/products/components/meters/meter-form-skeleton";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const t = await getTranslations('Meters');
  return {
    title: `${t('form.newMeter')} | Solifyn`,
  };
}

export default async function CreateMeterPage({
  params,
  searchParams
}: {
  params: Promise<{ locale: string }>,
  searchParams: Promise<{ duplicateId?: string }>
}) {
  const { locale } = await params;
  const { duplicateId } = await searchParams;

  return (
    <LiveModeGuard>
      <div className="pb-20">
        <Suspense fallback={<MeterFormSkeleton />}>
          <MeterCreateServer duplicateId={duplicateId} locale={locale} />
        </Suspense>
      </div>
    </LiveModeGuard>
  );
}

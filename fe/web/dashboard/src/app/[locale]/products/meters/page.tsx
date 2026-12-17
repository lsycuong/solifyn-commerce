import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { MetersList } from "@/features/products/components/meters/meters-list.server";
import { MetersSkeleton } from "@/features/products/components/meters/meters-skeleton.server";
import LiveModeGuard from "@/components/auth/LiveModeGuard";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return {
    title: "Meters | Solifyn",
  };
}

export default async function MetersPage({
  params,
  searchParams
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ selectedId?: string }>;
}) {
  const [{ locale }, { selectedId }, t] = await Promise.all([
    params,
    searchParams,
    getTranslations('Meters')
  ]);

  return (
    <LiveModeGuard>
      <div className="pb-20 pt-6 max-w-8xl mx-auto">
        <Suspense fallback={<MetersSkeleton />}>
          <MetersList locale={locale} selectedId={selectedId} />
        </Suspense>
      </div>
    </LiveModeGuard>
  );
}

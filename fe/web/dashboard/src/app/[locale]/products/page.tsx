import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { ProductsList } from "@/features/products/components/products/products-list.server";
import LiveModeGuard from "@/components/auth/LiveModeGuard";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata.products' });
  return {
    title: t('title'),
    description: t('description')
  };
}

import { TableSkeleton } from "@/components/ui/Skeleton";

export default async function ProductsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;

  return (
    <LiveModeGuard>
      <div className="space-y-8 pb-20 pt-6 max-w-8xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <ProductsHeader /> {/* Force translation update */}
        </div>

        <Suspense fallback={<TableSkeleton rows={8} cols={5} />}>
          <ProductsList locale={locale} />
        </Suspense>
      </div>
    </LiveModeGuard>
  );
}

async function ProductsHeader() {
  const t = await getTranslations('products.listPage');
  return (
    <div className="space-y-1">
      <h1 className="text-xl  text-zinc-900 dark:text-zinc-200 ">
        {t('title')}
      </h1>
      <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 ">
        {t('description')}
      </p>
    </div>
  );
}
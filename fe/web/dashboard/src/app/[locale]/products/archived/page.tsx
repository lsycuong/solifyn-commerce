import { getTranslations } from "next-intl/server";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata.trash' });
  return {
    title: `Archived | Products`,
    description: t('description')
  };
}

import { ArchivedProductsList } from "@/features/products/components/products/archived-products-list.server";

export default async function ArchivedProductsPage() {
  return <ArchivedProductsList />;
}

import { getTranslations } from "next-intl/server";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata.collections' });
  return {
    title: t('title'),
    description: t('description')
  };
}

import { CollectionsList } from "@/features/products/components/collections/collections-list.server";

export default async function CollectionsPage() {
  return <CollectionsList />;
}

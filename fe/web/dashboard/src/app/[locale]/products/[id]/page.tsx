import { getTranslations } from "next-intl/server";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; id: string }> }) {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'ProductDetail' });
    return {
        title: t('title'),
    };
}

import { Suspense } from "react";
import { ProductDetail } from "@/features/products/components/products/product-detail.server";
import { ProductDetailSkeleton } from "@/features/products/components/products/product-detail-skeleton";

export default async function ProductDetailPage({ 
    params,
    searchParams
}: { 
    params: Promise<{ locale: string; id: string }>;
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
    const { locale, id } = await params;
    const resolvedSearchParams = await searchParams;
    
    return (
        <Suspense fallback={<ProductDetailSkeleton />}>
            <ProductDetail 
                productId={id} 
                locale={locale} 
                searchParams={resolvedSearchParams} 
            />
        </Suspense>
    );
}

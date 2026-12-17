"use client";

import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ProductDetailInitialData } from "../../types/products";
import { fetchProduct, fetchPayments } from "../../services/product-detail";
import { ProductHeader } from "./product-header.client";
import { DashboardTabs, TabId } from "@/features/dashboard/components/dashboard-tabs.client";
import { AnimatePresence, motion } from "framer-motion";
import { ProductRevenueChart } from "./product-revenue-chart.client";
import { ProductTransactionsTable } from "./product-transactions-table.client";
import { ProductCustomers } from "./product-customers.client";
import { ProductDiscountsTable } from "./product-discounts-table.client";
import { useTranslations } from "next-intl";

interface ProductDetailClientProps {
    productId: string;
    locale: string;
    initialData: ProductDetailInitialData;
}

export default function ProductDetailClient({ productId, locale, initialData }: ProductDetailClientProps) {
    const t = useTranslations('ProductDetail');
    const searchParams = useSearchParams();

    // URL-based state management
    const activeTab = (searchParams.get('activeTab') as TabId) || "revenue";
    const status = searchParams.get('status') || "all";
    const page = parseInt(searchParams.get('page') || "1");
    const pageSize = parseInt(searchParams.get('page_size') || "10");

    // Query for Product Info - Hydrated by server
    const { data: product } = useQuery({
        queryKey: ['product', productId],
        queryFn: () => fetchProduct(productId),
        initialData: initialData.product,
        staleTime: 60_000,
    });

    // Query for Payments - Hydrated by server for initial page
    const { data: paymentsRes, isLoading: isPaymentsLoading } = useQuery({
        queryKey: ['product-payments', product?.id, status, page, pageSize],
        queryFn: () => fetchPayments(product!.id!, { page, pageSize, status }),
        initialData: (status === 'all' && page === 1 && pageSize === 10) ? initialData.payments : undefined,
        enabled: !!product?.id,
        staleTime: 30_000,
    });

    const payments = paymentsRes?.items || [];
    const totalCount = paymentsRes?.total_count || 0;

    return (
        <div className="space-y-8 pb-20 pt-6 max-w-8xl mx-auto  animate-in fade-in duration-700">
            {/* Header with Title and Timeframe Filters */}
            <ProductHeader title={product?.name || t('title')} />

            {/* Global Dashboard Tabs - Syncs with URL activeTab */}
            <DashboardTabs activeTab={activeTab} allowedTabs={["revenue", "customers"]} />

            <AnimatePresence mode="wait">
                <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    className="space-y-8"
                >
                    {activeTab === "revenue" ? (
                        <>
                            {/* Revenue Analytics & Charts */}
                            <ProductRevenueChart whopProductId={product?.id || ''} />

                            {/* Transactions History Table */}
                            <ProductTransactionsTable
                                payments={payments}
                                totalCount={totalCount}
                                isLoading={isPaymentsLoading}
                            />

                            {/* Discounts Section */}
                            <ProductDiscountsTable whopProductId={product?.id || ''} currency={product?.currency} />
                        </>
                    ) : (
                        /* Customers Analytics Tab */
                        <ProductCustomers whopProductId={product?.id || ''} />
                    )}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}

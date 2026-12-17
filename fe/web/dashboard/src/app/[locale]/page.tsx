import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { DashboardHeader } from "@/features/dashboard/components/dashboard-header.server";
import { DashboardFilters } from "@/features/dashboard/components/dashboard-filters.client";
import { RevenueViewContainer } from "@/features/dashboard/components/revenue-view-container.server";
import { type TabId } from "@/features/dashboard/components/dashboard-tabs.client";
import { DashboardSkeleton } from "@/components/ui/Skeleton";
import { DashboardCustomers } from "@/features/dashboard/components/dashboard-customers.client";
import { RevenueBreakdownView } from "@/features/dashboard/components/revenue-breakdown-view.client";
import { RetentionView } from "@/features/dashboard/components/retention-view.client";
import { SuccessRateView } from "@/features/dashboard/components/success-rate-view.client";

/**
 * @description Metadata generation for the Dashboard page.
 * Uses Server-side translations for SEO optimization.
 */
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata.dashboard' });
  return {
    title: t('title'),
    description: t('description')
  };
}

interface PageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    activeTab?: TabId;
    mode?: 'total' | 'net';
    chartType?: 'daily' | 'cumulative';
    productId?: string;
    // Tab-scoped timeframe params
    revenue_timeframe?: string;
    revenue_start?: string;
    revenue_end?: string;
    customers_timeframe?: string;
    customers_start?: string;
    customers_end?: string;
    successRate_timeframe?: string;
    successRate_start?: string;
    successRate_end?: string;
  }>;
}

/**
 * DashboardPage - Follows Island Architecture and RSC-First approach.
 * Minimizes Client-side code by isolating interactivity into leaf islands.
 */
export default async function DashboardPage({ params, searchParams }: PageProps) {
  // 1. Data Retrieval on Server
  const {
    activeTab = "revenue",
    mode = "total",
    chartType = "daily",
    productId = "all",
    revenue_timeframe = "30d",
    revenue_start,
    revenue_end,
    customers_timeframe = "allTime",
    customers_start,
    customers_end,
  } = await searchParams;

  return (
    <main className="max-w-8xl mx-auto pb-20 pt-8 space-y-12">
      {/* Static Server Component */}
      <DashboardHeader />

      <DashboardFilters timeframe={revenue_timeframe} activeTab={activeTab} />

      {/* Dynamic Content Area - Switched on Server based on searchParams */}
      <section className="min-h-[400px]">
        <Suspense fallback={<DashboardSkeleton />}>
          {activeTab === "revenue" ? (
            <RevenueViewContainer
              timeframe={revenue_timeframe}
              start={revenue_start}
              end={revenue_end}
              mode={mode}
              chartType={chartType}
              productId={productId}
            />
          ) : activeTab === "breakdown" ? (
            <RevenueBreakdownView />
          ) : activeTab === "retention" ? (
            <RetentionView />
          ) : activeTab === "successRate" ? (
            <SuccessRateView />
          ) : (
            <DashboardCustomers timeframe={customers_timeframe} start={customers_start} end={customers_end} />
          )}
        </Suspense>
      </section>
    </main>
  );
}

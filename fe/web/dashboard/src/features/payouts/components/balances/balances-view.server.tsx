import { Suspense } from "react";
import { BalancesStats, BalancesStatsSkeleton } from "./balances-stats.server";
import { BalancesFilters } from "./balances-filters.client";
import { BalancesTableContainer } from "./balances-table-container.server";
import { BalancesTableSkeleton } from "./balances-table-skeleton";
import { BalancesTableProvider } from "./BalancesTableContext";
import LiveModeGuard from "@/components/auth/LiveModeGuard";

interface Props {
  searchParams: Record<string, string | string[] | undefined>;
}

export async function BalancesView({ searchParams }: Props) {
  return (
    <LiveModeGuard>
      <div className="space-y-8 pb-20 pt-4">
        {/* Total Balance Card - Granular Streaming */}
        <Suspense fallback={<BalancesStatsSkeleton />}>
          <BalancesStats searchParams={searchParams} />
        </Suspense>

        <div className="space-y-6">
          <BalancesTableProvider>
            {/* Filters & Header - Rendered immediately */}
            <BalancesFilters />

            {/* Table Section - Independent Streaming with Premium Skeleton */}
            <Suspense fallback={<BalancesTableSkeleton />}>
              <BalancesTableContainer searchParams={searchParams} />
            </Suspense>
          </BalancesTableProvider>
        </div>
      </div>
    </LiveModeGuard>
  );
}


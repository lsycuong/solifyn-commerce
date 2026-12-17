import { apiFetch, isRedirectError } from "@/lib/api-server";
import { getBalanceSummary } from "../../services/balance";
import { BalancesStatsClient } from "./balances-stats-client.client";

interface Props {
  searchParams: Record<string, string | string[] | undefined>;
}

export async function BalancesStats({ searchParams }: Props) {
  const search = typeof searchParams.search === 'string' ? searchParams.search : undefined;
  const eventType = typeof searchParams.eventType === 'string' ? searchParams.eventType : 'all';
  const currency = typeof searchParams.currency === 'string' ? searchParams.currency : 'all';
  const createdAtGte = typeof searchParams.from === 'string' ? new Date(searchParams.from).toISOString() : undefined;
  const createdAtLte = typeof searchParams.to === 'string' ? new Date(searchParams.to).toISOString() : undefined;

  let summary;
  try {
    summary = await getBalanceSummary({
      search,
      eventType,
      currency,
      createdAtGte,
      createdAtLte
    }, apiFetch);
  } catch (error: any) {
    if (isRedirectError(error)) throw error;
    console.error("Failed to fetch balance summary:", error);
    return (
      <div className="p-12 text-center bg-white dark:bg-[#111] border border-zinc-200 dark:border-zinc-800 rounded-xl">
        <p className="text-zinc-600 dark:text-zinc-300 ">Failed to load balance summary</p>
      </div>
    );
  }

  return (
    <BalancesStatsClient dbBalance={summary.balance} dbCurrency={summary.currency} />
  );
}

export function BalancesStatsSkeleton() {
  return (
    <div className="bg-white dark:bg-[#111] border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden relative">
      {/* Shimmer Effect overlay */}
      <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/10 dark:via-white/5 to-transparent" />
      </div>

      <div className="p-5 flex items-center justify-between">
        <div className="flex items-center gap-5">
          {/* Icon placeholder */}
          <div className="w-12 h-12 rounded-xl bg-zinc-100 dark:bg-zinc-800/50" />

          <div className="space-y-3">
            {/* Title placeholder */}
            <div className="w-24 h-3 bg-zinc-100 dark:bg-zinc-800/50 rounded" />
            {/* Amount placeholder */}
            <div className="w-40 h-8 bg-zinc-100 dark:bg-zinc-800/50 rounded-lg" />
          </div>
        </div>

        {/* Breakdown button placeholder */}
        <div className="w-28 h-10 bg-zinc-100 dark:bg-zinc-800/50 rounded-lg" />
      </div>
    </div>
  );
}

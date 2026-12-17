"use client";

import { Skeleton } from "@/components/ui/Skeleton";

export function BalancesTableSkeleton() {
  return (
    <div className="space-y-6">
      {/* Filters Skeleton */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="w-48 h-8 bg-zinc-100 dark:bg-zinc-800/50 rounded-lg animate-pulse" />
          <div className="w-64 h-4 bg-zinc-100 dark:bg-zinc-800/30 rounded animate-pulse" />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-64 h-10 bg-zinc-100 dark:bg-zinc-800/50 rounded-lg animate-pulse" />
          <div className="w-32 h-10 bg-zinc-100 dark:bg-zinc-800/50 rounded-lg animate-pulse" />
          <div className="w-48 h-10 bg-zinc-100 dark:bg-zinc-800/50 rounded-lg animate-pulse" />
          <div className="w-32 h-10 bg-zinc-100 dark:bg-zinc-800/50 rounded-lg animate-pulse" />
        </div>
      </div>

      {/* Table Skeleton */}
      <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden bg-white dark:bg-[#111]">
        <div className="h-12 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/20 px-6 flex items-center gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className={`h-4 bg-zinc-200 dark:bg-zinc-800/50 rounded animate-pulse ${i === 1 ? 'w-24' : 'flex-1'}`} />
          ))}
        </div>
        <div className="divide-y divide-zinc-100 dark:divide-white/5">
          {[1, 2, 3, 4, 5].map((row) => (
            <div key={row} className="px-6 py-6 flex items-center gap-4">
              <div className="w-24 h-4 bg-zinc-100 dark:bg-zinc-800/50 rounded animate-pulse" />
              <div className="flex-1 h-4 bg-zinc-50 dark:bg-zinc-800/30 rounded animate-pulse" />
              <div className="flex-1 h-6 bg-zinc-50 dark:bg-zinc-800/30 rounded-lg animate-pulse" />
              <div className="flex-1 h-4 bg-zinc-50 dark:bg-zinc-800/30 rounded animate-pulse" />
              <div className="w-16 h-4 bg-zinc-100 dark:bg-zinc-800/50 rounded animate-pulse" />
              <div className="w-24 h-4 bg-zinc-100 dark:bg-zinc-800/50 rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

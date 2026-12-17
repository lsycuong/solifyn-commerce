import React from 'react';

export const PaymentDetailSkeleton = () => {
  return (
    <div className="max-w-8xl mx-auto pb-20 pt-4 space-y-10 animate-in fade-in duration-500">
      {/* Header Skeleton */}
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 bg-zinc-200 dark:bg-zinc-200/5 rounded-xl animate-pulse" />
        <div className="space-y-2">
          <div className="w-64 h-7 bg-zinc-200 dark:bg-zinc-200/5 rounded-md animate-pulse" />
        </div>
      </div>

      {/* Hero Skeleton */}
      <div className="w-full h-48 bg-zinc-50 dark:bg-zinc-200/[0.02] border border-zinc-200 dark:border-zinc-800 rounded-3xl animate-pulse flex flex-col justify-center p-8 space-y-4">
        <div className="w-32 h-4 bg-zinc-200 dark:bg-zinc-200/5 rounded-md" />
        <div className="w-64 h-12 bg-zinc-300 dark:bg-zinc-200/10 rounded-xl" />
        <div className="w-48 h-4 bg-zinc-200 dark:bg-zinc-200/5 rounded-md" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-12">
          {/* Breakdown Section */}
          <div className="space-y-6">
            <div className="w-40 h-5 bg-zinc-200 dark:bg-zinc-200/5 rounded-md animate-pulse" />
            <div className="space-y-4 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex justify-between items-center py-2 border-b border-zinc-100 dark:border-zinc-800 last:border-0">
                  <div className="w-32 h-4 bg-zinc-100 dark:bg-zinc-200/5 rounded animate-pulse" />
                  <div className="w-24 h-4 bg-zinc-200 dark:bg-zinc-200/5 rounded animate-pulse" />
                </div>
              ))}
            </div>
          </div>

          {/* Entitlements Section */}
          <div className="space-y-6">
            <div className="w-40 h-5 bg-zinc-200 dark:bg-zinc-200/5 rounded-md animate-pulse" />
            <div className="w-full h-32 bg-zinc-50 dark:bg-zinc-200/[0.02] border border-zinc-200 dark:border-zinc-800 rounded-2xl animate-pulse" />
          </div>
        </div>

        {/* Right Column (Sidebar) */}
        <div className="space-y-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="space-y-6 p-6 border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900/50">
              <div className="w-32 h-4 bg-zinc-200 dark:bg-zinc-200/5 rounded-md animate-pulse mb-4" />
              <div className="space-y-4">
                <div className="flex justify-between">
                  <div className="w-20 h-3 bg-zinc-100 dark:bg-zinc-200/5 rounded" />
                  <div className="w-32 h-3 bg-zinc-200 dark:bg-zinc-200/10 rounded" />
                </div>
                <div className="flex justify-between">
                  <div className="w-20 h-3 bg-zinc-100 dark:bg-zinc-200/5 rounded" />
                  <div className="w-32 h-3 bg-zinc-200 dark:bg-zinc-200/10 rounded" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

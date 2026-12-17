import React from 'react';

export const PaymentDetailSkeleton = () => {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div className="w-32 h-10 bg-zinc-200 dark:bg-zinc-200/5 rounded-lg animate-pulse" />
        <div className="flex gap-3">
          <div className="w-24 h-10 bg-zinc-200 dark:bg-zinc-200/5 rounded-lg animate-pulse" />
          <div className="w-24 h-10 bg-zinc-200 dark:bg-zinc-200/5 rounded-lg animate-pulse" />
        </div>
      </div>

      <div className="space-y-4">
        <div className="w-48 h-12 bg-zinc-200 dark:bg-zinc-200/5 rounded-xl animate-pulse" />
        <div className="w-64 h-4 bg-zinc-100 dark:bg-zinc-200/5 rounded animate-pulse" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-12">
          <div className="space-y-6">
            <div className="w-32 h-4 bg-zinc-200 dark:bg-zinc-200/5 rounded animate-pulse" />
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="w-full h-16 bg-zinc-100 dark:bg-zinc-200/5 rounded-xl animate-pulse" />
              ))}
            </div>
          </div>
          <div className="space-y-6">
            <div className="w-32 h-4 bg-zinc-200 dark:bg-zinc-200/5 rounded animate-pulse" />
            <div className="w-full h-64 bg-zinc-100 dark:bg-zinc-200/5 rounded-2xl animate-pulse" />
          </div>
        </div>

        <div className="space-y-10">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-4 p-6 bg-zinc-50/50 dark:bg-zinc-200/[0.02] border border-zinc-100 dark:border-zinc-800 rounded-2xl">
              <div className="w-24 h-4 bg-zinc-200 dark:bg-zinc-200/5 rounded animate-pulse mb-6" />
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="w-16 h-3 bg-zinc-100 dark:bg-zinc-200/5 rounded animate-pulse" />
                  <div className="w-24 h-4 bg-zinc-200 dark:bg-zinc-200/5 rounded animate-pulse" />
                </div>
                <div className="space-y-2">
                  <div className="w-16 h-3 bg-zinc-100 dark:bg-zinc-200/5 rounded animate-pulse" />
                  <div className="w-24 h-4 bg-zinc-200 dark:bg-zinc-200/5 rounded animate-pulse" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

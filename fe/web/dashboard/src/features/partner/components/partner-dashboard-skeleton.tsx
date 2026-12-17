import React from "react";

export function PartnerDashboardSkeleton() {
  return (
    <div className="space-y-8 pb-16 animate-pulse">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-3">
          <div className="h-8 w-56 rounded-md bg-zinc-100 dark:bg-zinc-200/10" />
          <div className="h-4 w-full max-w-xl rounded-md bg-zinc-100 dark:bg-zinc-200/10" />
        </div>
        <div className="h-10 w-32 rounded-lg bg-zinc-100 dark:bg-zinc-200/10" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-36 rounded-xl border border-zinc-200 dark:border-white/10 p-5"
          >
            <div className="flex items-center justify-between">
              <div className="h-3 w-24 rounded bg-zinc-100 dark:bg-zinc-200/10" />
              <div className="h-4 w-4 rounded bg-zinc-100 dark:bg-zinc-200/10" />
            </div>
            <div className="mt-8 h-8 w-28 rounded bg-zinc-100 dark:bg-zinc-200/10" />
            <div className="mt-3 h-3 w-36 rounded bg-zinc-100 dark:bg-zinc-200/10" />
          </div>
        ))}
      </div>

      <div className="h-96 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-100 dark:bg-zinc-200/5" />

      <div className="h-80 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-100 dark:bg-zinc-200/5" />

      <div className="h-64 rounded-xl border border-zinc-200 dark:border-white/10" />
    </div>
  );
}

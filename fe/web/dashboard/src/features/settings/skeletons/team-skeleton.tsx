import { Skeleton } from "@/components/ui/Skeleton";

export function TeamSettingsSkeleton() {
  return (
    <div className="max-w-8xl mx-auto space-y-8 pb-20 pt-6 ">
      {/* Tabs Skeleton */}
      <div className="flex gap-4 border-b border-zinc-200 dark:border-white/10 pb-2">
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-6 w-24" />
      </div>

      {/* Header Skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-10 w-32 rounded-lg" />
      </div>

      {/* Table Skeleton */}
      <div className="bg-white dark:bg-[#111] border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden">
        <div className="border-b border-zinc-200 dark:border-zinc-800 p-4 flex gap-4">
          <Skeleton className="h-4 w-1/4" />
          <Skeleton className="h-4 w-1/6" />
          <Skeleton className="h-4 w-1/6" />
          <Skeleton className="h-4 w-1/6" />
          <Skeleton className="h-4 w-1/12" />
        </div>
        <div className="divide-y divide-zinc-200 dark:divide-white/5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="p-4 flex gap-4 items-center">
              <div className="w-1/4 flex items-center gap-3">
                <Skeleton className="h-8 w-8 rounded-full" />
                <div className="space-y-1">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3 w-32" />
                </div>
              </div>
              <Skeleton className="h-5 w-1/6 rounded-md" />
              <Skeleton className="h-5 w-1/6 rounded-md" />
              <Skeleton className="h-4 w-1/6" />
              <Skeleton className="h-8 w-8 rounded-md ml-auto" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import { Skeleton } from "@/components/ui/Skeleton";

export function BusinessSettingsSkeleton() {
  return (
    <div className="max-w-8xl mx-auto space-y-8 pb-20 pt-6 ">
      {/* Tabs Skeleton */}
      <div className="flex gap-4 border-b border-zinc-200 dark:border-white/10 pb-2">
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-6 w-24" />
      </div>

      {/* Header Skeleton */}
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-64" />
      </div>

      {/* Business Details Area */}
      <div className="border border-zinc-200 dark:border-white/10 rounded-xl p-5 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 w-full md:w-auto">
            <Skeleton className="h-6 w-52" />
            <Skeleton className="h-4 w-40" />
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pt-4 border-t border-zinc-200/50 dark:border-zinc-800">
          <div className="space-y-3">
            <Skeleton className="h-8 w-64 rounded-lg" />
            <Skeleton className="h-4 w-48" />
          </div>
          <div className="space-y-2 w-full md:w-56">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
        </div>
      </div>

      {/* Brands List Area */}
      <div className="space-y-6 pt-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-9 w-24 rounded-lg" />
        </div>

        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="border border-zinc-200 dark:border-white/10 rounded-xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Skeleton className="w-10 h-10 rounded-lg" />
                <Skeleton className="h-5 w-32" />
              </div>
              <div className="flex items-center gap-3">
                <Skeleton className="h-5 w-16 rounded-md" />
                <Skeleton className="h-5 w-5 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

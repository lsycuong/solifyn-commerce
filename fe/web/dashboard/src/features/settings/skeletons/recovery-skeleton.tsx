import { Skeleton } from "@/components/ui/Skeleton";

export function RecoverySettingsSkeleton() {
  return (
    <div className="max-w-8xl mx-auto space-y-8 pb-20 pt-6 ">
      {/* Tabs Skeleton */}
      <div className="flex gap-4 border-b border-zinc-200 dark:border-white/10 pb-2">
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-6 w-24" />
      </div>

      {/* Header Skeleton */}
      <div className="space-y-2">
        <Skeleton className="h-8 w-52" />
        <Skeleton className="h-4 w-64" />
      </div>

      {/* Main Settings Card Skeleton */}
      <div className="border border-zinc-200 dark:border-white/10 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-200 dark:border-white/10">
          <Skeleton className="h-5 w-40" />
        </div>

        <div className="divide-y divide-zinc-200 dark:divide-white/10">
          {[1, 2].map((i) => (
            <div key={i} className="p-6 space-y-4">
              <div className="flex items-start justify-between gap-6">
                <div className="space-y-2 w-full max-w-xl">
                  <Skeleton className="h-5 w-48" />
                  <Skeleton className="h-3 w-full" />
                </div>
                <Skeleton className="h-6 w-11 rounded-full shrink-0" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

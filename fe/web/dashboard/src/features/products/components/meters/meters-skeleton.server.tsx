import { Skeleton } from "@/components/ui/Skeleton";

export function MetersSkeleton() {
  return (
    <div className="flex gap-6 h-[900px]">
      {/* Sidebar Skeleton */}
      <div className="w-96 flex flex-col border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden bg-white dark:bg-zinc-950">
        <div className="p-3 border-b border-zinc-100 dark:border-zinc-800/50">
          <Skeleton className="h-6 w-24" />
        </div>
        <div className="p-3 space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-16 w-full rounded-lg" />
          ))}
        </div>
      </div>

      {/* Content Skeleton */}
      <div className="flex-1 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-zinc-950">
        <div className="px-4 py-5 border-b border-zinc-100 dark:border-zinc-800/50">
          <div className="flex gap-4">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-20" />
          </div>
        </div>
        <div className="p-8 space-y-6">
          <div className="flex justify-between">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-8 w-24" />
          </div>
          <div className="grid grid-cols-2 gap-6">
            <Skeleton className="h-32 w-full rounded-xl" />
            <Skeleton className="h-32 w-full rounded-xl" />
          </div>
          <Skeleton className="h-[350px] w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

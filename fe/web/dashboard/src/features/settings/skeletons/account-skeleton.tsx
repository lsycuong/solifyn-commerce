import { Skeleton } from "@/components/ui/Skeleton";

export function AccountSettingsSkeleton() {
  return (
    <div className="max-w-8xl mx-auto space-y-8 pb-20 pt-6 ">
      {/* Tabs Skeleton */}
      <div className="flex gap-4 border-b border-zinc-200 dark:border-white/10 pb-2">
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-6 w-24" />
      </div>

      {/* Header Skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-10 w-36 rounded-lg" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Forms */}
        <div className="lg:col-span-2 space-y-8">
          {/* Profile Section */}
          <div className="border border-zinc-300 dark:border-white/10 rounded-xl overflow-hidden">
            <div className="px-5 py-3 border-b border-zinc-300 dark:border-white/10">
              <Skeleton className="h-5 w-24" />
            </div>
            <div className="p-5 space-y-8">
              <div className="flex flex-col sm:flex-row items-center gap-8">
                <Skeleton className="w-16 h-16 rounded-lg" />
                <div className="space-y-2 w-full sm:w-auto">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-48" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-10 w-full rounded-lg" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-10 w-full rounded-lg" />
                </div>
              </div>
            </div>
          </div>

          {/* Security Section */}
          <div className="border border-zinc-300 dark:border-white/10 rounded-xl overflow-hidden">
            <div className="px-5 py-3 border-b border-zinc-300 dark:border-white/10">
              <Skeleton className="h-5 w-24" />
            </div>
            <div className="p-5 space-y-6">
              <div className="space-y-2">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-10 w-full rounded-lg" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-10 w-full rounded-lg" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-10 w-full rounded-lg" />
                </div>
              </div>
              <div className="flex justify-end">
                <Skeleton className="h-10 w-32 rounded-lg" />
              </div>
            </div>
          </div>
        </div>

        {/* Right Audit Log */}
        <div>
          <div className="border border-zinc-300 dark:border-white/10 rounded-xl">
            <div className="px-5 py-3 border-b border-zinc-300 dark:border-white/10">
              <Skeleton className="h-5 w-32" />
            </div>
            <div className="p-5 space-y-6">
              <div className="space-y-2">
                <Skeleton className="h-3 w-28" />
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-36" />
              </div>
              <div className="space-y-2 pt-4 border-t border-zinc-300 dark:border-zinc-800">
                <Skeleton className="h-3 w-28" />
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-36" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

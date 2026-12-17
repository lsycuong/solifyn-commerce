import { Skeleton } from "@/components/ui/Skeleton";

export function ProductDetailSkeleton() {
    return (
        <div className="space-y-8 pb-20 pt-6 max-w-8xl mx-auto ">
            {/* Header Skeleton */}
            <div className="flex items-center justify-between">
                <Skeleton className="h-10 w-32 rounded-lg" />
                <Skeleton className="h-10 w-48 rounded-lg" />
                <Skeleton className="h-10 w-40 rounded-lg" />
            </div>

            {/* Tabs Skeleton */}
            <Skeleton className="h-12 w-full rounded-none border-b border-zinc-200 dark:border-white/10" />

            {/* KPI Cards Skeleton */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Skeleton className="h-32 w-full rounded-xl" />
                <Skeleton className="h-32 w-full rounded-xl" />
            </div>

            {/* Chart Skeleton */}
            <Skeleton className="h-[450px] w-full rounded-xl" />

            {/* Table Skeleton */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <Skeleton className="h-6 w-32" />
                    <Skeleton className="h-10 w-48" />
                </div>
                <Skeleton className="h-[400px] w-full rounded-xl" />
            </div>
        </div>
    );
}

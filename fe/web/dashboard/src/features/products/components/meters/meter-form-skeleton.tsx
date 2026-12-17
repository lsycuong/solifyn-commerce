import { Skeleton } from "@/components/ui/Skeleton";

export function MeterFormSkeleton() {
    return (
        <div className="max-w-8xl mx-auto py-8 px-4 animate-in fade-in duration-500">
            <div className="flex items-center justify-between mb-10">
                <div className="flex items-center gap-5">
                    <Skeleton className="w-10 h-10 rounded-lg" />
                    <div className="space-y-2">
                        <Skeleton className="h-6 w-32" />
                        <Skeleton className="h-4 w-64" />
                    </div>
                </div>
                <Skeleton className="h-10 w-32 rounded-lg" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Left Column: Form Skeleton */}
                <div className="lg:col-span-7 p-8 border border-zinc-200 dark:border-zinc-800 rounded-xl space-y-8">
                    <div className="space-y-6">
                        <div className="flex items-center gap-2">
                            <Skeleton className="w-5 h-5 rounded-full" />
                            <Skeleton className="h-4 w-32" />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div className="space-y-3">
                                <Skeleton className="h-4 w-24" />
                                <Skeleton className="h-10 w-full rounded-lg" />
                            </div>
                            <div className="space-y-3">
                                <Skeleton className="h-4 w-24" />
                                <Skeleton className="h-10 w-full rounded-lg" />
                            </div>
                        </div>
                        <div className="space-y-3">
                            <Skeleton className="h-4 w-24" />
                            <Skeleton className="h-20 w-full rounded-lg" />
                        </div>
                    </div>

                    <div className="space-y-5">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Skeleton className="w-5 h-5 rounded-full" />
                                <Skeleton className="h-4 w-32" />
                            </div>
                            <Skeleton className="w-11 h-6 rounded-full" />
                        </div>
                        <Skeleton className="h-40 w-full rounded-lg" />
                    </div>
                </div>

                {/* Right Column: Preview Skeleton */}
                <div className="lg:col-span-5 relative">
                    <div className="sticky top-8 space-y-5">
                        <div className="flex items-center justify-between">
                            <Skeleton className="h-4 w-40" />
                            <Skeleton className="h-6 w-24 rounded-full" />
                        </div>
                        <Skeleton className="h-[400px] w-full rounded-xl" />
                    </div>
                </div>
            </div>
        </div>
    );
}

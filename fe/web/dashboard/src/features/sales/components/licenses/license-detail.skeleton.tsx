import React from 'react';

export const LicenseDetailSkeleton = () => {
    return (
        <div className="max-w-8xl mx-auto space-y-8 animate-in fade-in duration-500 pt-4">
            {/* Header Skeleton */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-zinc-100 dark:bg-zinc-200/5 rounded-lg animate-pulse" />
                    <div className="space-y-2">
                        <div className="w-64 h-7 bg-zinc-200 dark:bg-zinc-200/10 rounded-md animate-pulse" />
                        <div className="w-40 h-4 bg-zinc-100 dark:bg-zinc-200/5 rounded-md animate-pulse" />
                    </div>
                </div>
                <div className="w-32 h-10 bg-zinc-100 dark:bg-zinc-200/5 rounded-lg animate-pulse" />
            </div>

            <div className="grid grid-cols-1 gap-8">
                {/* Summary Card Skeleton */}
                <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden bg-white dark:bg-transparent">
                    <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
                        <div className="w-32 h-5 bg-zinc-200 dark:bg-zinc-200/10 rounded animate-pulse" />
                        <div className="w-20 h-6 bg-zinc-100 dark:bg-zinc-200/5 rounded-full animate-pulse" />
                    </div>
                    <div className="p-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                            <div key={i} className="space-y-3">
                                <div className="w-20 h-3 bg-zinc-100 dark:bg-zinc-200/5 rounded" />
                                <div className="w-32 h-5 bg-zinc-200 dark:bg-zinc-200/10 rounded-md" />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Table Skeleton */}
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <div className="w-40 h-6 bg-zinc-200 dark:bg-zinc-200/10 rounded-md animate-pulse" />
                        <div className="w-24 h-5 bg-zinc-100 dark:bg-zinc-200/5 rounded animate-pulse" />
                    </div>
                    <div className="w-full h-[400px] bg-zinc-50 dark:bg-zinc-200/[0.02] border border-zinc-200 dark:border-zinc-800 rounded-2xl animate-pulse" />
                </div>
            </div>
        </div>
    );
};

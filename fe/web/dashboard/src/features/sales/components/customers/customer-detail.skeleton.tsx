import React from 'react';

export const CustomerDetailSkeleton = () => {
    return (
        <div className="space-y-10 pb-20 pt-4 animate-in fade-in duration-500">
            {/* Header Frame Skeleton */}
            <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-transparent">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="flex items-start gap-6">
                        <div className="w-10 h-10 rounded-lg bg-zinc-100 dark:bg-zinc-200/5 animate-pulse shrink-0" />
                        <div className="space-y-4">
                            <div className="h-7 w-56 bg-zinc-200 dark:bg-zinc-200/10 rounded-md animate-pulse" />
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 bg-zinc-100 dark:bg-zinc-200/5 rounded-full" />
                                    <div className="h-4 w-48 bg-zinc-100 dark:bg-zinc-200/5 rounded-md animate-pulse" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 bg-zinc-100 dark:bg-zinc-200/5 rounded-full" />
                                    <div className="h-4 w-32 bg-zinc-100 dark:bg-zinc-200/5 rounded-md animate-pulse" />
                                </div>
                            </div>
                            <div className="flex gap-3 pt-2">
                                <div className="h-7 w-32 bg-zinc-50 dark:bg-zinc-200/5 rounded-md animate-pulse" />
                                <div className="h-7 w-40 bg-zinc-50 dark:bg-zinc-200/5 rounded-md animate-pulse" />
                            </div>
                        </div>
                    </div>
                    <div className="h-10 w-36 bg-zinc-900 dark:bg-zinc-200 rounded-md animate-pulse " />
                </div>
            </div>

            {/* Tabs Skeleton */}
            <div className="flex items-center gap-8 border-b border-zinc-200 dark:border-zinc-800">
                <div className="pb-4 px-2 w-40 h-10 border-b-2 border-zinc-900 dark:border-white/20 animate-pulse" />
                <div className="pb-4 px-2 w-40 h-10 opacity-30 bg-zinc-50 dark:bg-zinc-200/5 rounded-t-md" />
            </div>

            {/* Content Skeleton */}
            <div className="space-y-12">
                <div className="space-y-6">
                    <div className="h-6 w-48 bg-zinc-100 dark:bg-zinc-200/5 rounded-md animate-pulse" />
                    <div className="h-[300px] w-full bg-zinc-50 dark:bg-zinc-200/[0.02] border border-zinc-100 dark:border-zinc-800 rounded-2xl animate-pulse" />
                </div>
                <div className="space-y-6">
                    <div className="h-6 w-48 bg-zinc-100 dark:bg-zinc-200/5 rounded-md animate-pulse" />
                    <div className="h-[300px] w-full bg-zinc-50 dark:bg-zinc-200/[0.02] border border-zinc-100 dark:border-zinc-800 rounded-2xl animate-pulse" />
                </div>
            </div>
        </div>
    );
};

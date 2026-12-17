import React from 'react';

export const DiscountFormSkeleton = () => {
    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500 pt-10">
            {/* Header Skeleton */}
            <div className="space-y-3">
                <div className="w-64 h-8 bg-zinc-200 dark:bg-zinc-200/10 rounded-lg animate-pulse" />
                <div className="w-96 h-4 bg-zinc-100 dark:bg-zinc-200/5 rounded-md animate-pulse" />
            </div>

            {/* Form Card Skeleton */}
            <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900/50 p-8 space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="space-y-3">
                            <div className="w-24 h-4 bg-zinc-100 dark:bg-zinc-200/5 rounded animate-pulse" />
                            <div className="w-full h-11 bg-zinc-50 dark:bg-zinc-200/[0.02] border border-zinc-100 dark:border-zinc-800 rounded-xl animate-pulse" />
                        </div>
                    ))}
                </div>

                <div className="space-y-6">
                    <div className="w-32 h-4 bg-zinc-100 dark:bg-zinc-200/5 rounded animate-pulse" />
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="h-20 bg-zinc-50 dark:bg-zinc-200/[0.02] border border-zinc-100 dark:border-zinc-800 rounded-xl animate-pulse" />
                        ))}
                    </div>
                </div>

                <div className="pt-6 border-t border-zinc-100 dark:border-zinc-800 flex justify-end gap-4">
                    <div className="w-24 h-10 bg-zinc-100 dark:bg-zinc-200/5 rounded-lg animate-pulse" />
                    <div className="w-32 h-10 bg-zinc-900 dark:bg-zinc-200 rounded-lg animate-pulse" />
                </div>
            </div>
        </div>
    );
};

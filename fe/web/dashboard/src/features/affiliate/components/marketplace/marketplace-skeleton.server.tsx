
export function MarketplaceSkeleton() {
  return (
    <div className="space-y-8 pb-16 animate-pulse">
      <div className="space-y-3">
        <div className="h-8 w-56 rounded bg-zinc-100 dark:bg-zinc-200/10" />
        <div className="h-4 w-full max-w-3xl rounded bg-zinc-100 dark:bg-zinc-200/10" />
      </div>
      <div className="h-36 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-zinc-900/10" />
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="h-72 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-zinc-900/10" />
        ))}
      </div>
    </div>
  );
}

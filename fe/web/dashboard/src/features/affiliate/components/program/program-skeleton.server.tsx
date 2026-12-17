
export function ProgramSkeleton() {
  return (
    <div className="space-y-8 pb-16 animate-pulse">
      <div className="space-y-3">
        <div className="h-8 w-72 rounded bg-zinc-100 dark:bg-zinc-200/10" />
        <div className="h-4 w-full max-w-3xl rounded bg-zinc-100 dark:bg-zinc-200/10" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-32 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-zinc-900/10" />
        ))}
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        <div className="xl:col-span-3 h-96 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-zinc-900/10" />
        <div className="xl:col-span-2 h-96 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-zinc-900/10" />
      </div>
      <div className="h-10 w-full rounded border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-zinc-900/10" />
      <div className="h-96 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-zinc-900/10" />
    </div>
  );
}

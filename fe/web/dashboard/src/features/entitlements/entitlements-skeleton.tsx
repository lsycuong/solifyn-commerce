import { TableSkeleton } from "@/components/ui/Skeleton";
import { ShieldCheck } from "lucide-react";

export function EntitlementsSkeleton() {
  return (
    <div className="space-y-8 pb-20 pt-6 animate-pulse">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-zinc-300 animate-pulse" />
            <div className="h-8 w-48 bg-zinc-100 dark:bg-zinc-800 rounded animate-pulse" />
          </div>
          <div className="h-4 w-64 bg-zinc-50 dark:bg-zinc-900 rounded animate-pulse" />
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 w-full">
        <div className="flex flex-wrap items-center gap-3">
          <div className="h-10 w-64 bg-zinc-50 dark:bg-zinc-900 rounded-md animate-pulse" />
          <div className="h-10 w-32 bg-zinc-50 dark:bg-zinc-900 rounded-md animate-pulse" />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="h-10 w-24 bg-zinc-50 dark:bg-zinc-900 rounded-md animate-pulse" />
          <div className="h-10 w-48 bg-zinc-50 dark:bg-zinc-900 rounded-md animate-pulse" />
        </div>
      </div>

      <TableSkeleton rows={10} cols={7} />
    </div>
  );
}

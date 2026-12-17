
interface DataTableSkeletonProps {
  columnCount: number;
  rowCount?: number;
}

export function DataTableSkeleton({ columnCount, rowCount = 6 }: DataTableSkeletonProps) {
  return (
    <>
      {Array.from({ length: rowCount }).map((_, i) => (
        <tr key={i} className="border-b border-zinc-200 dark:border-zinc-800 h-[64px]">
          {Array.from({ length: columnCount }).map((_, j) => (
            <td key={j} className="px-5 py-4">
              <div className="flex items-center gap-3">
                {/* Column specifics based on index */}
                {j === 0 ? (
                  <>
                    <div className="w-11 h-11 rounded-xl bg-zinc-100 dark:bg-zinc-200/5 animate-pulse shrink-0" />
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="h-4 w-2/3 bg-zinc-100 dark:bg-zinc-200/5 rounded-md animate-pulse" />
                      <div className="h-3 w-1/3 bg-zinc-100 dark:bg-zinc-200/5 rounded-md animate-pulse" />
                    </div>
                  </>
                ) : (
                  <div className={`h-4 bg-zinc-100 dark:bg-zinc-200/5 rounded-md animate-pulse ${j === columnCount - 1 ? 'w-24 ml-auto' : 'w-2/3 mx-auto'
                    }`} />
                )}
              </div>
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

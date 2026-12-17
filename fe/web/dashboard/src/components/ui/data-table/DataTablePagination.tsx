import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";

export interface DataTablePaginationProps {
  pageSize: number;
  setPageSize: (size: number) => void;
  pageNumber: number;
  setPageNumber: (page: number | ((p: number) => number)) => void;
  totalCount: number;
}

export function DataTablePagination({
  pageSize,
  setPageSize,
  pageNumber,
  setPageNumber,
  totalCount,
}: DataTablePaginationProps) {
  const t = useTranslations('DataTable');

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <span className=" text-zinc-400">
          {t('rowsPerPage')}:
        </span>
        <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-200/5 p-1 rounded-md">
          {[5, 10, 25, 50, 100].map((size) => (
            <button
              key={size}
              onClick={() => { setPageSize(size); setPageNumber(1); }}
              className={`px-3 py-1  rounded-md transition-all ${pageSize === size
                ? 'bg-white dark:bg-zinc-200/10 text-black dark:text-zinc-200 '
                : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300'
                }`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-6">
        <span className=" text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 whitespace-nowrap">
          {t('viewing')} ({totalCount === 0 ? 0 : Math.min(totalCount, (pageNumber - 1) * pageSize + 1)} - {Math.min(pageNumber * pageSize, totalCount)})
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPageNumber(p => Math.max(1, p - 1))}
            disabled={pageNumber === 1 || totalCount === 0}
            className="p-1.5 rounded-md bg-white dark:bg-zinc-800/70 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 disabled:opacity-50 transition-all"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => setPageNumber(p => p + 1)}
            disabled={pageNumber * pageSize >= totalCount || totalCount === 0}
            className="p-1.5 rounded-md bg-white dark:bg-zinc-800/70 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 disabled:opacity-50 transition-all"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

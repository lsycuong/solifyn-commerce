"use client";

import { useState, useEffect, useRef } from "react";
import { apiFetch } from "@/lib/api";
import { Undo2 } from "lucide-react";
import { CopyButton } from "@/components/ui/CopyButton";
import { useTranslations } from "next-intl";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useDataTable, PaginatedDataTable, ColumnDef } from "@/components/ui/data-table";
import { FilterDropdown } from "@/components/ui/FilterDropdown";
import Link from "next/link";
import { DetailedDate } from "@/components/ui/DetailedDate";

const INITIAL_COLUMNS_CONFIG = [
  { id: 'refund_id', label: 'table.refundId', align: 'left' as const },
  { id: 'payment_id', label: 'table.paymentId', align: 'left' as const },
  { id: 'amount', label: 'table.amount', align: 'left' as const },
  { id: 'status', label: 'table.status', align: 'center' as const },
  { id: 'created_at', label: 'table.date', align: 'right' as const },
];


export default function CustomerRefunds({ customerId }: { customerId: string }) {
  const t = useTranslations('Payments');
  const rt = useTranslations('Refunds');

  const [refunds, setRefunds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalCount, setTotalCount] = useState(0);

  const tableState = useDataTable({ initialColumns: INITIAL_COLUMNS_CONFIG, initialSort: { key: 'created_at', direction: 'desc' } });

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [internalStatusFilter, setInternalStatusFilter] = useState("all");

  const fetchInProgress = useRef(false);

  const fetchRefunds = async () => {
    if (fetchInProgress.current) return;
    fetchInProgress.current = true;
    setLoading(true);

    try {
      const params = new URLSearchParams({
        customer_id: customerId,
        pageNumber: pageNumber.toString(),
        pageSize: pageSize.toString(),
      });

      if (statusFilter !== "all") {
        params.append("status", statusFilter);
      }

      const res = await apiFetch(`/refunds?${params.toString()}`);
      setRefunds(res.body?.items || res.items || []);
      setTotalCount(res.body?.total_count || res.total_count || 0);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      fetchInProgress.current = false;
    }
  };

  useEffect(() => {
    fetchRefunds();
  }, [customerId, pageNumber, pageSize, statusFilter]);

  const columns: ColumnDef<any>[] = INITIAL_COLUMNS_CONFIG.map(col => ({
    id: col.id,
    label: col.label,
    align: col.align as 'left' | 'center' | 'right',
    renderCell: (refund: any) => {
      if (col.id === 'refund_id') return (
        <div className="flex items-center gap-1 group/copy">
          <span className="text-zinc-900 dark:text-zinc-200">{refund.refund_id}</span>
          <CopyButton value={refund.refund_id} />
        </div>
      );
      if (col.id === 'payment_id') return (
        <div className="flex items-center gap-1 group/copy">
          <Link href={`/payments/${refund.payment_id}`} className="text-zinc-900 dark:text-zinc-200 hover:underline">{refund.payment_id}</Link>
          <CopyButton value={refund.payment_id} />
        </div>
      );
      if (col.id === 'amount') return (
        <span className=" text-black dark:text-zinc-200 ">
          {refund.amount.toLocaleString('en-US', { style: 'currency', currency: refund.currency || 'USD' })}
        </span>
      );
      if (col.id === 'status') return (
        <StatusBadge status={refund.status} t={t} />
      );
      if (col.id === 'created_at') return (
        <DetailedDate date={refund.created_at} />
      );
      return null;
    }
  }));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className=" text-zinc-950 dark:text-zinc-200">{t('details.refunds', { defaultValue: 'Refunds' })}</h3>
        <FilterDropdown
          isOpen={isFilterOpen}
          onToggle={() => setIsFilterOpen(!isFilterOpen)}
          onClose={() => setIsFilterOpen(false)}
          label={t('actions.filters')}
          hasActiveFilters={statusFilter !== 'all'}
          width="w-64"
        >
          <div>
            <h4 className="text-zinc-400 mb-3">{rt('filters.filterBy')}</h4>
            <div className="space-y-4">
              <p className="text-zinc-600 dark:text-zinc-300">{rt('filters.status')}</p>
              <div className="space-y-3">
                {[
                  { id: "all", label: rt('filters.allStatuses') },
                  { id: "succeeded", label: t('status.succeeded') },
                  { id: "pending", label: t('status.processing') },
                  { id: "failed", label: t('status.failed') }
                ].map((s) => (
                  <label key={s.id} className="flex items-center gap-3 cursor-pointer group">
                    <div className="relative flex items-center justify-center">
                      <input
                        type="radio"
                        name="refund_status"
                        checked={internalStatusFilter === s.id}
                        onChange={() => setInternalStatusFilter(s.id)}
                        className="peer hidden"
                      />
                      <div className="w-5 h-5 rounded-full border-2 border-zinc-200 dark:border-white/10 peer-checked:border-zinc-900 dark:peer-checked:border-white flex items-center justify-center transition-all bg-white dark:bg-[#111]">
                        <div className="w-2 h-2 rounded-full bg-zinc-900 dark:bg-zinc-200 scale-0 peer-checked:scale-100 transition-all" />
                      </div>
                    </div>
                    <span className=" text-zinc-600 dark:text-zinc-300 group-hover:text-black dark:group-hover:text-zinc-200 transition-colors">{s.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex gap-2">
            <button
              onClick={() => { setInternalStatusFilter("all"); setStatusFilter("all"); setIsFilterOpen(false); }}
              className="flex-1 py-1.5  text-zinc-600 dark:text-zinc-300 hover:text-black dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/5 rounded-xl transition-all"
            >
              {rt('filters.clear')}
            </button>
            <button
              onClick={() => { setStatusFilter(internalStatusFilter); setIsFilterOpen(false); }}
              className="flex-1 py-1.5 bg-black dark:bg-zinc-200 text-zinc-200 dark:text-black rounded-xl  hover:opacity-90 transition-all "
            >
              {rt('filters.apply')}
            </button>
          </div>
        </FilterDropdown>
      </div>

      <PaginatedDataTable
        data={refunds}
        columns={columns}
        tableState={tableState}
        loading={loading}
        loadingText={rt('filters.loading')}
        emptyText={rt('filters.empty')}
        emptyIcon={<Undo2 className="w-6 h-6" />}
        getKey={(r) => r.refund_id}
        bt={rt}
        pagination={{
          pageSize,
          setPageSize,
          pageNumber,
          setPageNumber,
          totalCount
        }}
      />
    </div>
  );
}

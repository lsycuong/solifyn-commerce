"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "@/i18n/routing";
import { apiFetch } from "@/lib/api";
import { CreditCard } from "lucide-react";
import { CopyButton } from "@/components/ui/CopyButton";
import { useTranslations } from "next-intl";
import { AnimatePresence } from "framer-motion";
import { RefundModal } from "@/features/transactions/components/refunds/refund-modal.client";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useDataTable, PaginatedDataTable, ColumnDef } from "@/components/ui/data-table";
import { FilterDropdown, FilterActions } from "@/components/ui/FilterDropdown";
import { DetailedDate } from "@/components/ui/DetailedDate";

const INITIAL_COLUMNS_CONFIG = [
  { id: 'id', label: 'table.id', align: 'left' as const },
  { id: 'amount', label: 'table.amount', align: 'left' as const },
  { id: 'status', label: 'table.status', align: 'center' as const },
  { id: 'refund', label: 'table.refund', align: 'right' as const, hideMenu: true },
  { id: 'created_at', label: 'table.date', align: 'left' as const },
];

export default function CustomerPayments({ customerId }: { customerId: string }) {
  const t = useTranslations('Payments');
  const router = useRouter();
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalCount, setTotalCount] = useState(0);

  const tableState = useDataTable({ initialColumns: INITIAL_COLUMNS_CONFIG, initialSort: { key: 'created_at', direction: 'desc' } });

  const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);
  const [selectedPaymentForRefund, setSelectedPaymentForRefund] = useState<any>(null);

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [internalStatusFilter, setInternalStatusFilter] = useState("all");

  const fetchInProgress = useRef(false);

  const fetchPayments = async () => {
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

      const res = await apiFetch(`/payments?${params.toString()}`);
      const paymentsList = res.body?.items || res.items || [];

      setPayments(paymentsList);
      setTotalCount(res.body?.total_count || res.total_count || 0);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      fetchInProgress.current = false;
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [customerId, pageNumber, pageSize, statusFilter]);


  const columns: ColumnDef<any>[] = INITIAL_COLUMNS_CONFIG.map(col => ({
    id: col.id,
    label: col.label,
    align: col.align as 'left' | 'center' | 'right',
    hideMenu: col.hideMenu,
    renderCell: (payment: any) => {
      if (col.id === 'id') return (
        <div className="flex items-center gap-1.5  text-zinc-600 dark:text-zinc-200 group/copy">
          <span className="group-hover/copy:text-zinc-900 dark:group-hover/copy:text-zinc-200 transition-colors">{payment.payment_id}</span>
          <CopyButton value={payment.payment_id} />
        </div>
      );
      if (col.id === 'amount') return (
        <div className="flex flex-row gap-2">
          <span className="text-zinc-900 dark:text-zinc-200 tracking-tight">
            {payment.total_amount.toLocaleString('en-US', { style: 'currency', currency: payment.currency || 'USD' })}
          </span>
        </div>
      );
      if (col.id === 'status') return (
        <StatusBadge status={payment.status} t={t} />
      );
      if (col.id === 'refund') return (
        <button
          onClick={(e) => { e.stopPropagation(); setSelectedPaymentForRefund(payment); setIsRefundModalOpen(true); }}
          disabled={payment.status === 'refunded' || payment.status === 'failed'}
          className="px-3 py-1 bg-[#f8f9fb] dark:bg-zinc-200/5 border border-zinc-200 whitespace-nowrap dark:border-zinc-800 rounded-md text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 transition-all active:scale-[0.98] disabled:opacity-30"
        >
          {t('actions.initiateRefund')}
        </button>
      );
      if (col.id === 'created_at') return (
        <DetailedDate date={payment.created_at} />
      );
      return null;
    }
  }));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className=" text-zinc-950 dark:text-zinc-200">{t('details.payments', { defaultValue: 'Payment History' })}</h3>
        <FilterDropdown
          isOpen={isFilterOpen}
          onToggle={() => setIsFilterOpen(!isFilterOpen)}
          onClose={() => setIsFilterOpen(false)}
          label={t('actions.filters')}
          hasActiveFilters={statusFilter !== 'all'}
          width="w-72"
        >
          <div>
            <h4 className="text-zinc-400 mb-3">{t('filters.filterBy')}</h4>
            <div className="space-y-4">
              <p className="text-zinc-600 dark:text-zinc-300">{t('filters.status')}</p>
              <div className="space-y-3">
                {[
                  { id: "all", label: t('filters.allStatuses') },
                  { id: "processing", label: t('status.processing') },
                  { id: "succeeded", label: t('status.succeeded') },
                  { id: "failed", label: t('status.failed') },
                  { id: "requires_payment_method", label: t('status.requires_payment_method') },
                  { id: "requires_customer_action", label: t('status.requires_customer_action') }
                ].map((s) => (
                  <label key={s.id} className="flex items-center gap-3 cursor-pointer group">
                    <div className="relative flex items-center justify-center">
                      <input
                        type="radio"
                        name="payment_status"
                        checked={internalStatusFilter === s.id}
                        onChange={() => setInternalStatusFilter(s.id)}
                        className="peer hidden"
                      />
                      <div className="w-5 h-5 rounded-full border-2 border-zinc-200 dark:border-white/10 peer-checked:border-zinc-900 dark:peer-checked:border-white flex items-center justify-center transition-all bg-white dark:bg-[#111]">
                        <div className="w-2 h-2 rounded-full bg-zinc-900 dark:bg-zinc-200 scale-0 peer-checked:scale-100 transition-all" />
                      </div>
                    </div>
                    <span className="text-zinc-600 dark:text-zinc-300 group-hover:text-black dark:group-hover:text-zinc-200 transition-colors">{s.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <FilterActions
            onClear={() => { setInternalStatusFilter("all"); setStatusFilter("all"); setIsFilterOpen(false); }}
            onApply={() => { setStatusFilter(internalStatusFilter); setIsFilterOpen(false); }}
            clearLabel={t('actions.clear')}
            applyLabel={t('actions.filter')}
          />
        </FilterDropdown>
      </div>

      <PaginatedDataTable
        data={payments}
        columns={columns}
        tableState={tableState}
        loading={loading}
        loadingText={t('filters.loading')}
        emptyText={t('filters.noData')}
        emptyIcon={<CreditCard className="w-6 h-6" />}
        onRowClick={(payment) => router.push(`/transactions/payments/${payment.payment_id}`)}
        getKey={(p) => p.payment_id}
        bt={t}
        pagination={{
          pageSize,
          setPageSize,
          pageNumber,
          setPageNumber,
          totalCount
        }}
      />

      <AnimatePresence>
        {isRefundModalOpen && selectedPaymentForRefund && (
          <RefundModal
            payment={selectedPaymentForRefund}
            onClose={() => { setIsRefundModalOpen(false); setSelectedPaymentForRefund(null); }}
            onSuccess={() => { setIsRefundModalOpen(false); setSelectedPaymentForRefund(null); fetchPayments(); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

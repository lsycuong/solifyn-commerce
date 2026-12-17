"use client";

import { useTranslations } from "next-intl";
import { Copy, Tag } from "lucide-react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useState, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
    useDataTable,
    PaginatedDataTable,
    DataTableViewOptions,
    ColumnDef
} from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { DetailedDate } from "@/components/ui/DetailedDate";
import { FilterDropdown, FilterActions } from "@/components/ui/FilterDropdown";
import { RefundModal } from "@/features/transactions/components/refunds/refund-modal.client";
import { IPayment } from "@/features/transactions/types";
import { AnimatePresence } from "framer-motion";

interface ProductTransactionsTableProps {
    payments: IPayment[];
    totalCount: number;
    isLoading: boolean;
}

const INITIAL_COLUMNS_CONFIG = [
    { id: 'amount', label: 'transactions.amount', align: 'left' as const },
    { id: 'status', label: 'transactions.status', align: 'center' as const },
    { id: 'id', label: 'transactions.paymentId', align: 'left' as const },
    { id: 'payment_method', label: 'transactions.paymentMethod', align: 'left' as const },
    { id: 'discount', label: 'transactions.discount', align: 'left' as const },
    { id: 'created_at', label: 'transactions.date', align: 'left' as const },
    { id: 'refund', label: 'transactions.refund', align: 'right' as const, hideMenu: true },
];

export function ProductTransactionsTable({ payments, totalCount, isLoading }: ProductTransactionsTableProps) {
    const t = useTranslations('ProductDetail');
    const tp = useTranslations('Payments');
    const searchParams = useSearchParams();
    const router = useRouter();
    const pathname = usePathname();
    const queryClient = useQueryClient();

    const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);
    const [selectedPaymentForRefund, setSelectedPaymentForRefund] = useState<IPayment | null>(null);
    const [isEditColumnsOpen, setIsEditColumnsOpen] = useState(false);
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const statusFilter = searchParams.get('status') || 'all';
    const [internalStatusFilter, setInternalStatusFilter] = useState(statusFilter);

    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('page_size') || '10');

    const tableState = useDataTable({
        initialColumns: INITIAL_COLUMNS_CONFIG,
        initialSort: { key: 'created_at', direction: 'desc' }
    });

    const createQueryString = useCallback(
        (paramsToUpdate: Record<string, string>) => {
            const params = new URLSearchParams(searchParams.toString());
            Object.entries(paramsToUpdate).forEach(([name, value]) => {
                if (value === 'all') params.delete(name);
                else params.set(name, value);
            });
            return params.toString();
        },
        [searchParams]
    );

    const copyToClipboard = (text: string, e?: React.MouseEvent) => {
        e?.stopPropagation();
        navigator.clipboard.writeText(text);
    };

    const columns: ColumnDef<any>[] = INITIAL_COLUMNS_CONFIG.map(col => ({
        id: col.id,
        label: col.label,
        align: col.align as 'left' | 'center' | 'right',
        renderCell: (payment: IPayment) => {
            if (col.id === 'amount') return (
                <span className=" text-zinc-900 dark:text-zinc-200">
                    {payment.total_amount.toLocaleString('en-US', { style: 'currency', currency: payment.currency || 'USD' })}
                </span>
            );
            if (col.id === 'status') return (
                <StatusBadge status={payment.status} t={tp} />
            );
            if (col.id === 'id') return (
                <div className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300 group/id">
                    <span
                        onClick={() => router.push(`/transactions/payments/${payment.payment_id}`)}
                        className="cursor-pointer underline decoration-dashed underline-offset-4 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors"
                    >
                        {payment.payment_id}
                    </span>
                    <button
                        onClick={(e) => copyToClipboard(payment.payment_id, e)}
                        className="p-1 opacity-0 group-hover/id:opacity-100 hover:bg-zinc-100 dark:hover:bg-white/10 rounded transition-all text-zinc-400 hover:text-emerald-500"
                    >
                        <Copy className="w-3 h-3" />
                    </button>
                </div>
            );
            if (col.id === 'payment_method') return (
                <span className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">
                    {(payment as any).payment_method || '-'}
                </span>
            );
            if (col.id === 'discount') return (
                <div className="flex items-center gap-1.5">
                    {payment.discount_code ? (
                        <div className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 rounded  text-emerald-600 dark:text-emerald-400 ">
                            <Tag className="w-3 h-3" />
                            {payment.discount_code}
                        </div>
                    ) : (
                        <span className="text-zinc-400 dark:text-zinc-600">-</span>
                    )}
                </div>
            );
            if (col.id === 'created_at') return (
                <DetailedDate date={payment.created_at} />
            );
            if (col.id === 'refund') return (
                <div className="flex items-center justify-end gap-2">
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPaymentForRefund(payment);
                            setIsRefundModalOpen(true);
                        }}
                        disabled={payment.status === 'refunded' || payment.status === 'failed'}
                        className="px-3 py-1 bg-[#f8f9fb] dark:bg-zinc-200/5 border border-zinc-200 whitespace-nowrap dark:border-zinc-800 rounded-md text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 transition-all active:scale-[0.98] disabled:opacity-30"
                    >
                        {t('transactions.refund')}
                    </button>
                </div>
            );
            return null;
        }
    }));

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h3 className=" text-zinc-900 dark:text-zinc-200">{t('transactions.title')}</h3>
                <div className="flex items-center gap-2">
                    <DataTableViewOptions
                        columns={INITIAL_COLUMNS_CONFIG.map(c => ({ id: c.id, label: c.label }))}
                        visibleColumns={tableState.visibleColumns}
                        onToggleVisibility={tableState.toggleVisibility}
                        isOpen={isEditColumnsOpen}
                        onToggleOpen={() => setIsEditColumnsOpen(!isEditColumnsOpen)}
                        onClose={() => setIsEditColumnsOpen(false)}
                        bt={t}
                    />
                    <FilterDropdown
                        isOpen={isFilterOpen}
                        onToggle={() => setIsFilterOpen(!isFilterOpen)}
                        onClose={() => setIsFilterOpen(false)}
                        label={tp('actions.filters')}
                        hasActiveFilters={statusFilter !== 'all'}
                        width="w-72"
                    >
                        <div>
                            <h4 className="text-zinc-400 mb-3">{tp('filters.filterBy')}</h4>
                            <div className="space-y-4">
                                <p className="text-zinc-600 dark:text-zinc-300">{tp('filters.status')}</p>
                                <div className="space-y-3">
                                    {[
                                        { id: "processing", label: tp('status.processing') },
                                        { id: "succeeded", label: tp('status.succeeded') },
                                        { id: "failed", label: tp('status.failed') },
                                        { id: "requires_payment_method", label: tp('status.requires_payment_method') },
                                        { id: "requires_customer_action", label: tp('status.requires_customer_action') }
                                    ].map((s) => (
                                        <label key={s.id} className="flex items-center gap-3 cursor-pointer group">
                                            <div className="relative flex items-center justify-center">
                                                <input
                                                    type="radio"
                                                    name="status"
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
                            onClear={() => {
                                setInternalStatusFilter("all");
                                router.push(pathname + '?' + createQueryString({ status: 'all' }), { scroll: false });
                                setIsFilterOpen(false);
                            }}
                            onApply={() => {
                                router.push(pathname + '?' + createQueryString({ status: internalStatusFilter }), { scroll: false });
                                setIsFilterOpen(false);
                            }}
                            clearLabel={tp('actions.clear')}
                            applyLabel={tp('actions.filter')}
                        />
                    </FilterDropdown>
                </div>
            </div>

            <PaginatedDataTable
                columns={columns}
                data={payments}
                loading={isLoading}
                tableState={tableState}
                getKey={(p) => p.payment_id}
                bt={t}
                pagination={{
                    pageNumber: page,
                    setPageNumber: (p) => router.push(pathname + '?' + createQueryString({ page: p.toString() }), { scroll: false }),
                    pageSize,
                    setPageSize: (s) => router.push(pathname + '?' + createQueryString({ page_size: s.toString(), page: '1' }), { scroll: false }),
                    totalCount
                }}
            />

            <AnimatePresence>
                {isRefundModalOpen && selectedPaymentForRefund && (
                    <RefundModal
                        payment={selectedPaymentForRefund}
                        onClose={() => setIsRefundModalOpen(false)}
                        onSuccess={() => {
                            setIsRefundModalOpen(false);
                            queryClient.invalidateQueries({ queryKey: ['product-payments'] });
                            queryClient.invalidateQueries({ queryKey: ['product-ledger'] });
                        }}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}

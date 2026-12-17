"use client";

import { useMemo } from "react";
import { CopyButton } from "@/components/ui/CopyButton";
import { useTranslations } from "next-intl";
import { DataTable, ColumnDef, DataTableState, PaginatedDataTable, DataTablePaginationProps } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { DetailedDate } from "@/components/ui/DetailedDate";
import { IPayment } from "../../types";
import { useRouter } from "@/i18n/routing";

interface PaymentsTableProps {
    payments: IPayment[];
    tableState: DataTableState;
    loading: boolean;
    onInitiateRefund: (payment: IPayment) => void;
    pagination?: DataTablePaginationProps;
}

export function PaymentsTable({
    payments,
    tableState,
    loading,
    onInitiateRefund,
    pagination
}: PaymentsTableProps) {
    const t = useTranslations('Payments');
    const router = useRouter();

    const columns: ColumnDef<IPayment>[] = useMemo(() => [
        {
            id: 'customer',
            label: 'table.customer',
            align: 'left',
            renderCell: (payment) => (
                <div className="flex items-center gap-3">
                    <div className="min-w-0">
                        <div className="text-zinc-600 dark:text-zinc-200 truncate pr-2">
                            {payment.customer?.email}
                        </div>
                    </div>
                </div>
            )
        },
        {
            id: 'id',
            label: 'table.id',
            align: 'left',
            className: 'hidden lg:table-cell',
            renderCell: (payment) => (
                <div className="flex items-center gap-1.5  text-zinc-600 dark:text-zinc-200 group/copy">
                    <span className="group-hover/copy:text-zinc-900 dark:group-hover/copy:text-zinc-200 transition-colors">
                        {payment.payment_id}
                    </span>
                    <CopyButton value={payment.payment_id} />
                </div>
            )
        },
        {
            id: 'amount',
            label: 'table.amount',
            align: 'left',
            renderCell: (payment) => (
                <span className="text-zinc-900 dark:text-zinc-200 tracking-tight">
                    {Number(payment.total_amount || 0).toLocaleString('en-US', {
                        style: 'currency',
                        currency: payment.currency || 'USD'
                    })}
                </span>
            )
        },
        {
            id: 'pricingType',
            label: 'table.pricingType',
            align: 'left',
            className: 'hidden md:table-cell',
            renderCell: (payment) => {
                const type = (payment.pricing_type || 'one_time').toLowerCase();
                const isSubscription = type === 'renewal' || type === 'subscription';
                const isUsage = type === 'usage_based' || type === 'usage';

                let badgeClasses = "bg-blue-50 text-blue-700 border border-blue-100 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20";
                let label = t('sidebar.oneTime') || "One time";

                if (isSubscription) {
                    badgeClasses = "bg-purple-50 text-purple-700 border border-purple-100 dark:bg-purple-500/10 dark:text-purple-400 dark:border-purple-500/20";
                    label = t('sidebar.subscription') || "Subscription";
                } else if (isUsage) {
                    badgeClasses = "bg-red-50 text-red-700 border border-red-100 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20";
                    label = t('sidebar.usage') || "Usage";
                }

                return (
                    <span className={`px-2 py-0.5 rounded-md border text-xs whitespace-nowrap ${badgeClasses}`}>
                        {label}
                    </span>
                );
            }
        },
        {
            id: 'status',
            label: 'table.status',
            align: 'center',
            renderCell: (payment) => <StatusBadge status={payment.status} t={t} />
        },
        {
            id: 'refund',
            label: 'table.refund',
            align: 'right',
            className: 'hidden md:table-cell',
            renderCell: (payment) => {
                const canRefund = (
                    payment.status === 'succeeded' ||
                    payment.status === 'partially_refunded' ||
                    payment.status === 'dispute_won'
                ) && payment.refundable !== false;

                return (
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onInitiateRefund(payment);
                        }}
                        disabled={!canRefund}
                        className="px-3 py-1 bg-[#f8f9fb] dark:bg-zinc-200/5 border border-zinc-200 whitespace-nowrap dark:border-zinc-800 rounded-md text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 transition-all active:scale-[0.98] disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                        {t('actions.initiateRefund')}
                    </button>
                );
            }
        },
        {
            id: 'created_at',
            label: 'table.date',
            align: 'left',
            className: 'hidden sm:table-cell',
            renderCell: (payment) => <DetailedDate date={payment.created_at} />
        }
    ], [t, onInitiateRefund]);

    if (pagination) {
        return (
            <PaginatedDataTable
                data={payments}
                columns={columns}
                tableState={tableState}
                loading={loading}
                loadingText={t('loading') || "Loading Transactions..."}
                emptyText={t('empty') || "No transactions found"}
                onRowClick={(p) => router.push(`/transactions/payments/${p.payment_id}`)}
                getKey={(p) => p.payment_id}
                bt={t}
                pagination={pagination}
            />
        );
    }

    return (
        <DataTable
            data={payments}
            columns={columns}
            tableState={tableState}
            loading={loading}
            loadingText={t('loading') || "Loading Transactions..."}
            emptyText={t('empty') || "No transactions found"}
            onRowClick={(p) => router.push(`/transactions/payments/${p.payment_id}`)}
            getKey={(p) => p.payment_id}
            bt={t}
        />
    );
}

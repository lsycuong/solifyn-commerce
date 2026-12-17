"use client";

import { useMemo } from "react";
import { Tag, Trash2, XCircle, CheckCircle2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { DataTable, ColumnDef, DataTableState, PaginatedDataTable, DataTablePaginationProps } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CopyButton } from "@/components/ui/CopyButton";
import { IDiscount } from "../../types/discount";
import { getCurrencySymbol, getCurrencyDivisor } from "@/lib/currencies";

interface DiscountsTableProps {
    discounts: IDiscount[];
    tableState: DataTableState;
    loading: boolean;
    onDelete: (discount: IDiscount) => void;
    pagination?: DataTablePaginationProps;
}

export function DiscountsTable({
    discounts,
    tableState,
    loading,
    onDelete,
    pagination
}: DiscountsTableProps) {
    const t = useTranslations('Discounts');
    const router = useRouter();

    const columns: ColumnDef<IDiscount>[] = useMemo(() => [
        {
            id: 'code',
            label: t('table.code'),
            align: 'left',
            renderCell: (discount) => (
                <div className="flex items-center gap-2 group/copy">
                    <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0 border border-indigo-100 dark:border-indigo-500/20">
                        <Tag className="w-4 h-4" />
                    </div>
                    <span className="text-zinc-900 dark:text-zinc-200 truncate font-mono tracking-tight">{discount.code}</span>
                    <CopyButton value={discount.code} />
                </div>
            )
        },
        {
            id: 'name',
            label: t('table.name'),
            align: 'left',
            className: 'hidden md:table-cell',
            renderCell: (discount) => (
                <span className="text-zinc-600 dark:text-zinc-300 truncate">
                    {discount.name || '—'}
                </span>
            )
        },
        {
            id: 'type',
            label: t('table.type'),
            align: 'center',
            className: 'hidden md:table-cell',
            renderCell: (discount) => (
                <div className=" text-zinc-600 dark:text-zinc-300">
                    {t(`types.${discount.type}` as any)}
                </div>
            )
        },
        {
            id: 'amount',
            label: t('table.amount'),
            align: 'center',
            renderCell: (discount) => {
                const currency = (discount as any).currency || 'USD';
                const divisor = getCurrencyDivisor(currency);
                const symbol = getCurrencySymbol(currency);
                return (
                    <div className=" text-zinc-900 dark:text-zinc-200">
                        {discount.type === 'percentage'
                            ? `${(discount.amount / 100).toFixed((discount.amount / 100) % 1 === 0 ? 0 : 2)}%`
                            : `${symbol}${(discount.amount / divisor).toFixed(divisor === 1 ? 0 : divisor === 1000 ? 3 : 2)}`
                        }
                    </div>
                );
            }
        },
        {
            id: 'usage',
            label: t('table.usage'),
            align: 'center',
            className: 'hidden sm:table-cell',
            renderCell: (discount) => (
                <div className="flex flex-col items-center gap-1">
                    <span className=" text-zinc-900 dark:text-zinc-200">
                        {discount.times_used} / {discount.usage_limit || '∞'}
                    </span>
                    <div className="w-20 h-1.5 bg-zinc-100 dark:bg-zinc-200/5 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-indigo-500 rounded-full"
                            style={{ width: `${Math.min(100, (discount.times_used / (discount.usage_limit || 1)) * 100)}%` }}
                        />
                    </div>
                </div>
            )
        },
        {
            id: 'status',
            label: t('table.status'),
            align: 'center',
            renderCell: (discount) => <StatusBadge status={discount.status} t={t} />
        },
        {
            id: 'expires_at',
            label: t('table.expiresAt'),
            align: 'left',
            className: 'hidden lg:table-cell',
            renderCell: (discount) => (
                <div className="text-zinc-600 dark:text-zinc-300">
                    {discount.expires_at ? new Date(discount.expires_at).toLocaleDateString() : '—'}
                </div>
            )
        },
        {
            id: 'actions',
            label: t('table.actions'),
            align: 'right',
            renderCell: (discount) => (
                <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                    <button
                        onClick={() => onDelete(discount)}
                        className="p-2 text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-all"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>
            )
        }
    ], [t, onDelete]);

    if (pagination) {
        return (
            <PaginatedDataTable
                data={discounts}
                columns={columns}
                tableState={tableState}
                loading={loading}
                loadingText={t('loading') || "Fetching discounts..."}
                emptyText={t('actions.noDiscounts')}
                onRowClick={(discount) => router.push(`/sales/discounts/edit/${discount.discount_id}`)}
                getKey={(d) => d.discount_id}
                bt={(label) => label}
                pagination={pagination}
            />
        );
    }

    return (
        <DataTable
            data={discounts}
            columns={columns}
            tableState={tableState}
            loading={loading}
            loadingText={t('loading') || "Fetching discounts..."}
            emptyText={t('actions.noDiscounts')}
            onRowClick={(discount) => router.push(`/sales/discounts/edit/${discount.discount_id}`)}
            getKey={(d) => d.discount_id}
            bt={(label) => label}
        />
    );
}

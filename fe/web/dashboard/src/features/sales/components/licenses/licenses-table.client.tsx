"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Copy, Mail } from "lucide-react";
import { useTranslations } from "next-intl";
import { DataTable, ColumnDef, DataTableState, PaginatedDataTable, DataTablePaginationProps } from "@/components/ui/data-table";
import { DetailedDate } from "@/components/ui/DetailedDate";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ILicense } from "../../types/license";
import { ICustomer } from "../../types/customer";
import { useRouter } from "@/i18n/routing";

interface LicensesTableProps {
    licenses: ILicense[];
    customers: ICustomer[];
    tableState: DataTableState;
    loading: boolean;
    onToggleStatus: (id: string) => void;
    pagination?: DataTablePaginationProps;
}

export function LicensesTable({
    licenses,
    customers,
    tableState,
    loading,
    onToggleStatus,
    pagination
}: LicensesTableProps) {
    const t = useTranslations('Licenses');
    const tp = useTranslations('products');
    const router = useRouter();

    const copyToClipboard = (text: string, e?: React.MouseEvent) => {
        e?.stopPropagation();
        navigator.clipboard.writeText(text);
    };

    const columns: ColumnDef<ILicense>[] = useMemo(() => [
        {
            id: 'id',
            label: 'table.id',
            align: 'left',
            className: 'hidden md:table-cell',
            renderCell: (license) => (
                <div className="flex items-center gap-2 group/id">
                    <span className="text-zinc-900 dark:text-zinc-200 truncate w-47 group-hover/id:w-auto transition-all">
                        {license.id}
                    </span>
                    <button
                        onClick={(e) => copyToClipboard(license.id, e)}
                        className="p-1 opacity-0 group-hover/id:opacity-100 hover:bg-zinc-100 dark:hover:bg-white/10 rounded transition-all text-zinc-400"
                    >
                        <Copy className="w-3.5 h-3.5" />
                    </button>
                </div>
            )
        },
        {
            id: 'key',
            label: 'table.key',
            align: 'left',
            renderCell: (license) => (
                <div className="flex items-center gap-2 group/key">
                    <span className="text-zinc-900 dark:text-zinc-200 font-mono">
                        {license.key}
                    </span>
                    <button
                        onClick={(e) => copyToClipboard(license.key, e)}
                        className="p-1 opacity-0 group-hover/key:opacity-100 hover:bg-zinc-100 dark:hover:bg-white/10 rounded transition-all text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
                    >
                        <Copy className="w-3.5 h-3.5" />
                    </button>
                </div>
            )
        },
        {
            id: 'product',
            label: 'table.product',
            align: 'left',
            className: 'hidden lg:table-cell',
            renderCell: (license) => (
                <Link
                    href={`/products/${license.productId}`}
                    onClick={(e) => e.stopPropagation()}
                    className="text-zinc-900 dark:text-zinc-200 border-b border-dotted border-zinc-400 dark:border-zinc-400 cursor-pointer hover:text-blue-500 transition-colors"
                    title={license.product?.name || license.productId}
                >
                    {license.product?.whopId || license.productId || '—'}
                </Link>
            )
        },
        {
            id: 'customer',
            label: 'table.customer',
            align: 'left',
            renderCell: (license) => {
                const customer = license.customer || customers.find(c => c.id === license.customerId);
                const displayEmail = customer?.email || '—';
                return (
                    <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-200">
                        <Mail className="w-3.5 h-3.5 shrink-0" />
                        {customer ? (
                            <Link
                                href={`/sales/customers/${customer.id}`}
                                onClick={(e) => e.stopPropagation()}
                                className="truncate border-b border-dotted border-zinc-400 dark:border-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors"
                                title={customer.name || displayEmail}
                            >
                                {displayEmail}
                            </Link>
                        ) : (
                            <span className="truncate border-b border-dotted border-zinc-400 dark:border-zinc-300" title="—">
                                {displayEmail}
                            </span>
                        )}
                    </div>
                );
            }
        },
        {
            id: 'status',
            label: 'table.status',
            align: 'center',
            renderCell: (license) => (
                <button
                    onClick={(e) => { e.stopPropagation(); onToggleStatus(license.id); }}
                    className="transition-transform hover:scale-105 active:scale-95"
                >
                    <StatusBadge status={license.status.toLowerCase()} t={t}>
                        {t(`status.${license.status.toLowerCase()}`)}
                    </StatusBadge>
                </button>
            )
        },
        {
            id: 'created_at',
            label: 'table.created_at',
            align: 'left',
            className: 'hidden sm:table-cell',
            renderCell: (license) => <DetailedDate date={license.createdAt} />
        }
    ], [customers, onToggleStatus, t, tp]);

    if (pagination) {
        return (
            <PaginatedDataTable
                data={licenses}
                columns={columns}
                tableState={tableState}
                loading={loading}
                loadingText={t('loading')}
                emptyText={t('empty')}
                onRowClick={(l) => router.push(`/sales/licenses/${l.id}`)}
                getKey={(l) => l.id}
                bt={t}
                pagination={pagination}
            />
        );
    }

    return (
        <DataTable
            data={licenses}
            columns={columns}
            tableState={tableState}
            loading={loading}
            loadingText={t('loading')}
            emptyText={t('empty')}
            onRowClick={(l) => router.push(`/sales/licenses/${l.id}`)}
            getKey={(l) => l.id}
            bt={t}
        />
    );
}

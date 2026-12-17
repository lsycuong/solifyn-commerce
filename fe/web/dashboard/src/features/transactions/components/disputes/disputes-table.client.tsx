"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/routing";
import { DataTable, ColumnDef, DataTableState, PaginatedDataTable, DataTablePaginationProps } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { DetailedDate } from "@/components/ui/DetailedDate";
import { CopyButton } from "@/components/ui/CopyButton";
import { IDispute } from "../../types";

interface DisputesTableProps {
    disputes: IDispute[];
    tableState: DataTableState;
    loading: boolean;
    activeTab: 'disputes' | 'alerts';
    onRowClick: (item: any) => void;
    pagination?: DataTablePaginationProps;
}

export function DisputesTable({
    disputes,
    tableState,
    loading,
    activeTab,
    onRowClick,
    pagination
}: DisputesTableProps) {
    const t = useTranslations('Disputes');
    const router = useRouter();

    const columns: ColumnDef<any>[] = useMemo(() => {
        const base = [
            {
                id: 'dispute_id',
                label: activeTab === 'disputes' ? 'table.disputeId' : 'table.alertId',
                align: 'left' as const,
                renderCell: (item: any) => (
                    <div className="flex items-center gap-2 group/copy">
                        <span className=" text-zinc-900 dark:text-zinc-200">
                            {item.whopId}
                        </span>
                        <CopyButton value={item.whopId} />
                        {item.visaRdr && (
                            <StatusBadge status="visa_rdr" t={t}>
                                Visa RDR
                            </StatusBadge>
                        )}
                    </div>
                )
            },
            {
                id: 'status',
                label: 'table.status',
                align: 'center' as const,
                renderCell: (item: any) => <StatusBadge status={item.status} t={t} />
            },
            {
                id: 'amount',
                label: 'table.amount',
                align: 'left' as const,
                renderCell: (item: any) => (
                    <span className="text-black dark:text-zinc-200 ">
                        {parseFloat(item.amount).toLocaleString('en-US', {
                            style: 'currency',
                            currency: item.currency || 'USD'
                        })}
                    </span>
                )
            },
            {
                id: 'payment_id',
                label: 'table.paymentId',
                align: 'left' as const,
                className: 'hidden lg:table-cell',
                renderCell: (item: any) => {
                    const whopId = item.payment?.whopId || 'N/A';
                    return (
                        <div className="flex items-center gap-2 group/copy">
                            <Link
                                href={`/transactions/payments/${item.paymentId}`}
                                onClick={(e) => e.stopPropagation()}
                                className="text-zinc-900 dark:text-zinc-200 hover:text-blue-600 underline decoration-dotted decoration-zinc-900 dark:decoration-zinc-200 underline-offset-[5px] decoration-[1.2px] transition-colors"
                            >
                                {whopId}
                            </Link>
                            <CopyButton value={whopId} />
                        </div>
                    );
                }
            },
            {
                id: 'needs_response_by',
                label: 'table.needsResponseBy',
                align: 'left' as const,
                className: 'hidden md:table-cell',
                renderCell: (item: any) => item.needsResponseBy ? (
                    <DetailedDate date={item.needsResponseBy} />
                ) : (
                    <span className="text-zinc-400">---</span>
                )
            },
            {
                id: 'created_at',
                label: 'table.date',
                align: 'left' as const,
                className: 'hidden sm:table-cell',
                renderCell: (item: any) => <DetailedDate date={item.createdAt} />
            }
        ];
        return base;
    }, [activeTab, t, router]);

    if (pagination) {
        return (
            <PaginatedDataTable
                data={disputes}
                columns={columns}
                tableState={tableState}
                loading={loading}
                loadingText={t('syncing') || `Syncing ${activeTab === 'disputes' ? 'Disputes' : 'Alerts'}...`}
                emptyText={t('empty') || `No ${activeTab === 'disputes' ? 'disputes' : 'alerts'} found`}
                onRowClick={onRowClick}
                getKey={(item) => item.whopId || item.id}
                bt={t}
                pagination={pagination}
            />
        );
    }

    return (
        <DataTable
            data={disputes}
            columns={columns}
            tableState={tableState}
            loading={loading}
            loadingText={t('syncing') || `Syncing ${activeTab === 'disputes' ? 'Disputes' : 'Alerts'}...`}
            emptyText={t('empty') || `No ${activeTab === 'disputes' ? 'disputes' : 'alerts'} found`}
            onRowClick={onRowClick}
            getKey={(item) => item.whopId || item.id}
            bt={t}
        />
    );
}

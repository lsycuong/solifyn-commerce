"use client";

import { useMemo } from "react";
import { CopyButton } from "@/components/ui/CopyButton";
import { useTranslations } from "next-intl";
import { DataTable, ColumnDef, DataTableState, PaginatedDataTable, DataTablePaginationProps } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { DetailedDate } from "@/components/ui/DetailedDate";
import { IRefund } from "../../types";
import { useRouter } from "@/i18n/routing";

interface RefundsTableProps {
    refunds: IRefund[];
    tableState: DataTableState;
    loading: boolean;
    onRowClick: (refund: IRefund) => void;
    pagination?: DataTablePaginationProps;
}

export function RefundsTable({
    refunds,
    tableState,
    loading,
    onRowClick,
    pagination
}: RefundsTableProps) {
    const t = useTranslations('Payments');
    const rt = useTranslations('Refunds');
    const router = useRouter();


    const columns: ColumnDef<IRefund>[] = useMemo(() => [
        {
            id: 'refund_id',
            label: 'table.refundId',
            align: 'left',
            renderCell: (refund) => (
                <div className="flex items-center gap-1.5  text-zinc-900 dark:text-zinc-200 group/copy">
                    <span className="">{refund.refund_id}</span>
                    <CopyButton value={refund.refund_id} />
                </div>
            )
        },
        {
            id: 'payment_id',
            label: 'table.paymentId',
            align: 'left',
            className: 'hidden md:table-cell',
            renderCell: (refund) => (
                <div className="flex items-center gap-1.5  text-zinc-400 group/copy">
                    <span
                        className="cursor-pointer hover:underline hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors"
                        onClick={(e) => {
                            e.stopPropagation();
                            router.push(`/transactions/payments/${refund.payment_id}`);
                        }}
                    >
                        {refund.payment_id}
                    </span>
                    <CopyButton value={refund.payment_id} />
                </div>
            )
        },
        {
            id: 'amount',
            label: 'table.amount',
            align: 'left',
            renderCell: (refund) => (
                <span className=" text-black dark:text-zinc-200 ">
                    {refund.amount.toLocaleString('en-US', {
                        style: 'currency',
                        currency: refund.currency || 'USD'
                    })}
                </span>
            )
        },
        {
            id: 'status',
            label: 'table.status',
            align: 'center',
            renderCell: (refund) => <StatusBadge status={refund.status} t={t} />
        },
        {
            id: 'created_at',
            label: 'table.date',
            align: 'right',
            className: 'hidden sm:table-cell',
            renderCell: (refund) => <DetailedDate date={refund.created_at} />
        }
    ], [t, rt, router]);

    if (pagination) {
        return (
            <PaginatedDataTable
                data={refunds}
                columns={columns}
                tableState={tableState}
                loading={loading}
                loadingText={rt('syncing')}
                emptyText={rt('noRefunds')}
                onRowClick={onRowClick}
                getKey={(r) => r.id}
                bt={rt}
                pagination={pagination}
            />
        );
    }

    return (
        <DataTable
            data={refunds}
            columns={columns}
            tableState={tableState}
            loading={loading}
            loadingText={rt('syncing')}
            emptyText={rt('noRefunds')}
            onRowClick={onRowClick}
            getKey={(r) => r.id}
            bt={rt}
        />
    );
}

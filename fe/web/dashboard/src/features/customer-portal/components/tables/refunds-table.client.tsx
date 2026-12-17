"use client";

import { useState, useMemo } from "react";
import { FileText } from "lucide-react";
import { useDataTable, ColumnDef, PaginatedDataTable, DataTableViewOptions } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { DetailedDate } from "@/components/ui/DetailedDate";
import { CopyButton } from "@/components/ui/CopyButton";
import { ISharedPortalRefund } from "../../types";
import { useTranslations } from "next-intl";
import { getCurrencyDivisor } from "@/lib/currencies";

interface Props {
    initialRefunds: ISharedPortalRefund[];
    token?: string;
    isSandbox?: boolean;
}

export function RefundsTableClient({ initialRefunds, token, isSandbox }: Props) {
    const t = useTranslations("SharedPortal");

    const columns: ColumnDef<ISharedPortalRefund>[] = [
        {
            id: 'id',
            label: t("table.refundId"),
            align: 'left',
            renderCell: (r) => {
                const rid = r.whopId || r.refund_id || r.id;
                return (
                    <div className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300 group/copy">
                        <span className="group-hover/copy:text-zinc-900 dark:group-hover/copy:text-zinc-200 transition-colors font-mono text-sm tracking-tight">
                            {rid}
                        </span>
                        <CopyButton value={rid} />
                    </div>
                );
            }
        },
        {
            id: 'payment_id',
            label: t("table.paymentId"),
            align: 'left',
            renderCell: (r) => (
                <div className="flex items-center gap-1.5 text-zinc-400 group/copy">
                    <span className="group-hover/copy:text-zinc-900 dark:group-hover/copy:text-zinc-200 transition-colors font-mono text-sm tracking-tight">
                        {r.payment_id || '—'}
                    </span>
                    {r.payment_id && <CopyButton value={r.payment_id} />}
                </div>
            )
        },
        {
            id: 'amount',
            label: t("table.amount"),
            align: 'left',
            renderCell: (r) => {
                const divisor = getCurrencyDivisor(r.currency || 'USD');
                return (
                    <span className=" text-red-600 dark:text-red-400">
                        -{(r.amount / divisor).toLocaleString('en-US', { style: 'currency', currency: r.currency || 'USD' })}
                    </span>
                );
            }
        },
        {
            id: 'status',
            label: t("table.status"),
            align: 'center',
            renderCell: (r) => <StatusBadge status={r.status} t={(k: string) => k.replace('status.', '')} />
        },
        {
            id: 'reason',
            label: t("table.reason"),
            align: 'left',
            renderCell: (r) => (
                <span className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 truncate max-w-[150px] block">
                    {r.reason || t("table.standardRefund")}
                </span>
            )
        },
        {
            id: 'created_at',
            label: t("table.date"),
            align: 'right',
            renderCell: (r) => (
                <div className="flex flex-col items-end">
                    <DetailedDate date={r.created_at} />
                </div>
            )
        },
        {
            id: 'receipt',
            label: t("table.actions"),
            align: 'center',
            hideMenu: true,
            renderCell: (r) => {
                const rid = r.whopId || r.refund_id || r.id;
                return (
                    <a
                        href={`/en/transactions/refunds/${rid}/print`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-200 rounded-md text-xs  transition-all "
                    >
                        <FileText className="w-3.5 h-3.5" />
                        {t("table.receipt")}
                    </a>
                );
            }
        },
    ];

    const [pageNumber, setPageNumber] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [isEditColumnsOpen, setIsEditColumnsOpen] = useState(false);

    const paginatedRefunds = useMemo(() => {
        const start = (pageNumber - 1) * pageSize;
        return initialRefunds.slice(start, start + pageSize);
    }, [initialRefunds, pageNumber, pageSize]);

    const tableState = useDataTable({
        initialColumns: columns.map(c => ({ id: c.id!, label: c.label as string, align: c.align as any, hideMenu: c.hideMenu })),
        initialSort: { key: 'created_at', direction: 'desc' }
    });

    return (
        <div className="space-y-4">
            <div className="flex justify-end">
                <DataTableViewOptions
                    columns={columns.map(c => ({ id: c.id!, label: c.label as string }))}
                    visibleColumns={tableState.visibleColumns}
                    onToggleVisibility={tableState.toggleVisibility}
                    isOpen={isEditColumnsOpen}
                    onToggleOpen={() => setIsEditColumnsOpen(!isEditColumnsOpen)}
                    onClose={() => setIsEditColumnsOpen(false)}
                    bt={(key) => key}
                />
            </div>

            <div className="w-full overflow-x-auto min-w-0">
                <PaginatedDataTable
                    data={paginatedRefunds}
                    columns={columns}
                    tableState={tableState}
                    loading={false}
                    minWidth="min-w-[950px]"
                    emptyText={t("table.noRefunds")}
                    getKey={(r) => r.id}
                    bt={(key) => key}
                    pagination={{
                        pageSize,
                        setPageSize,
                        pageNumber,
                        setPageNumber,
                        totalCount: initialRefunds.length
                    }}
                />
            </div>
        </div>
    );
}

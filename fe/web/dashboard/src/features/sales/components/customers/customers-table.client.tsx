"use client";

import { useMemo } from "react";
import { Share2 } from "lucide-react";
import { CopyButton } from "@/components/ui/CopyButton";
import { useTranslations } from "next-intl";
import { DataTable, ColumnDef, DataTableState, PaginatedDataTable, DataTablePaginationProps } from "@/components/ui/data-table";
import { DetailedDate } from "@/components/ui/DetailedDate";
import { ICustomer } from "../../types/customer";
import { useRouter } from "@/i18n/routing";
import { getAvatarColors } from "@/components/layout/Sidebar/sidebar-constants";

interface CustomersTableProps {
    customers: ICustomer[];
    tableState: DataTableState;
    loading: boolean;
    onShareInvite: (customer: ICustomer) => void;
    pagination?: DataTablePaginationProps;
}

export function CustomersTable({
    customers,
    tableState,
    loading,
    onShareInvite,
    pagination
}: CustomersTableProps) {
    const t = useTranslations('Customers');
    const router = useRouter();


    const columns: ColumnDef<ICustomer>[] = useMemo(() => [
        {
            id: 'name',
            label: 'table.name',
            align: 'left',
            renderCell: (customer) => {
                const colors = getAvatarColors(customer.name || customer.email || "");
                return (
                    <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-md ${colors.bg} flex items-center justify-center shrink-0  ${colors.text}`}>
                            {customer.name?.charAt(0) || customer.email?.charAt(0) || '?'}
                        </div>
                        <div className="text-zinc-900 dark:text-zinc-200 truncate pr-2 tracking-tight">
                            {customer.name || "Anonymous"}
                        </div>
                    </div>
                );
            }
        },
        {
            id: 'email',
            label: 'table.email',
            align: 'left',
            renderCell: (customer) => (
                <div className="text-zinc-600 dark:text-zinc-300 truncate pr-2">
                    {customer.email}
                </div>
            )
        },
        {
            id: 'id',
            label: 'table.id',
            align: 'left',
            className: 'hidden lg:table-cell',
            renderCell: (customer) => (
                <div className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300 group/copy">
                    <span className="group-hover/copy:text-zinc-900 dark:group-hover/copy:text-zinc-300 transition-colors">
                        {customer.id}
                    </span>
                    <CopyButton value={customer.id} />
                </div>
            )
        },
        {
            id: 'phone',
            label: 'table.phone',
            align: 'left',
            className: 'hidden md:table-cell',
            renderCell: (customer) => (
                <span className="text-zinc-600 dark:text-zinc-300 ">
                    {customer.phone_number || "---"}
                </span>
            )
        },
        {
            id: 'date',
            label: 'table.date',
            align: 'left',
            className: 'hidden sm:table-cell',
            renderCell: (customer) => <DetailedDate date={customer.created_at} />
        },
        {
            id: 'actions',
            label: 'table.actions',
            align: 'right',
            renderCell: (customer) => (
                <div className="flex items-center justify-end gap-2">
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onShareInvite(customer);
                        }}
                        className="p-2 rounded-md bg-zinc-100 dark:bg-zinc-200/5 hover:bg-zinc-200 dark:hover:bg-white/10 transition-all text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-200 "
                    >
                        <Share2 className="w-4 h-4" />
                    </button>
                </div>
            )
        }
    ], [onShareInvite]);

    if (pagination) {
        return (
            <PaginatedDataTable
                data={customers}
                columns={columns}
                tableState={tableState}
                loading={loading}
                loadingText={t('loading') || "Fetching customers..."}
                emptyText={t('emptyText') || "No customers found"}
                onRowClick={(c) => router.push(`/sales/customers/${c.id}`)}
                getKey={(c) => c.id}
                bt={t}
                pagination={pagination}
            />
        );
    }

    return (
        <DataTable
            data={customers}
            columns={columns}
            tableState={tableState}
            loading={loading}
            loadingText={t('loading') || "Fetching customers..."}
            emptyText={t('emptyText') || "No customers found"}
            onRowClick={(c) => router.push(`/sales/customers/${c.id}`)}
            getKey={(c) => c.id}
            bt={t}
        />
    );
}

"use client";

import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useDataTable, DataTableViewOptions } from "@/components/ui/data-table";
import { SearchInput } from "@/components/ui/SearchInput";
import LiveModeGuard from "@/components/auth/LiveModeGuard";
import { SalesService } from "../../services/sales.service";
import { ICustomer } from "../../types/customer";
import { CustomersTable } from "./customers-table.client";
import { PortalInviteModal } from "@/features/sales/components/customers/portal-invite-modal.client";

interface CustomersListClientProps {
    initialCustomers: ICustomer[];
    initialTotal: number;
    locale: string;
}

const INITIAL_COLUMNS_CONFIG = [
    { id: 'name', label: 'table.name', align: 'left' as const },
    { id: 'email', label: 'table.email', align: 'left' as const },
    { id: 'id', label: 'table.id', align: 'left' as const },
    { id: 'phone', label: 'table.phone', align: 'left' as const },
    { id: 'date', label: 'table.date', align: 'left' as const },
    { id: 'actions', label: 'table.actions', align: 'right' as const },
];

export function CustomersListClient({
    initialCustomers,
    initialTotal,
    locale
}: CustomersListClientProps) {
    const t = useTranslations('Customers');

    // Customer Tab States
    const [search, setSearch] = useState("");
    const [pageNumber, setPageNumber] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [isEditColumnsOpen, setIsEditColumnsOpen] = useState(false);

    const [isPortalModalOpen, setIsPortalModalOpen] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState<ICustomer | null>(null);

    const tableState = useDataTable({
        initialColumns: INITIAL_COLUMNS_CONFIG,
        initialSort: { key: 'created_at', direction: 'desc' }
    });

    // Query Params
    const queryParams = useMemo(() => {
        const params = new URLSearchParams();
        if (search) params.append("search", search);
        params.append("pageNumber", pageNumber.toString());
        params.append("pageSize", pageSize.toString());
        return params;
    }, [search, pageNumber, pageSize]);

    // Queries
    const isInitialRender = !search && pageNumber === 1 && pageSize === 10;

    const { data: customersData, isLoading } = useQuery({
        queryKey: ['sales', 'customers', queryParams.toString()],
        queryFn: () => SalesService.getCustomers(queryParams),
        initialData: isInitialRender ? { items: initialCustomers, total: initialTotal } : undefined,
    });

    const customers = customersData?.items || [];
    const totalCount = customersData?.total || 0;

    return (
        <LiveModeGuard>
            <div className="space-y-8 pb-20 pt-4">
                <div className="space-y-6">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-xl text-black dark:text-zinc-200 tracking-tight">{t('title')}</h1>
                            <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 ">{t('subtitle')}</p>
                        </div>
                    </div>

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-3">
                            <SearchInput
                                placeholder={t('searchPlaceholder')}
                                value={search}
                                onChange={setSearch}
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-3">

                            <DataTableViewOptions
                                columns={INITIAL_COLUMNS_CONFIG}
                                visibleColumns={tableState.visibleColumns}
                                onToggleVisibility={tableState.toggleVisibility}
                                isOpen={isEditColumnsOpen}
                                onToggleOpen={() => setIsEditColumnsOpen(!isEditColumnsOpen)}
                                onClose={() => setIsEditColumnsOpen(false)}
                                bt={t}
                            />
                        </div>
                    </div>
                </div>

                <CustomersTable
                    customers={customers}
                    tableState={tableState}
                    loading={isLoading}
                    onShareInvite={(c) => {
                        setSelectedCustomer(c);
                        setIsPortalModalOpen(true);
                    }}
                    pagination={{
                        pageSize,
                        setPageSize,
                        pageNumber,
                        setPageNumber,
                        totalCount
                    }}
                />
            </div>

            <PortalInviteModal
                isOpen={isPortalModalOpen}
                onClose={() => setIsPortalModalOpen(false)}
                customerId={selectedCustomer?.id || ""}
                customerName={selectedCustomer?.name || t('details.anonymous')}
                t={t}
            />
        </LiveModeGuard>
    );
}

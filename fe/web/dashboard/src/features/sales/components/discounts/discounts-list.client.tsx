"use client";

import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Tag } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useDataTable, DataTableViewOptions } from "@/components/ui/data-table";
import { DateRangePicker } from "@/components/ui/DateRangePicker";
import { DiscountFilters } from "@/features/sales/components/discounts/discount-filters.client";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import LiveModeGuard from "@/components/auth/LiveModeGuard";
import { SalesService } from "../../services/sales.service";
import { IDiscount } from "../../types/discount";
import { DiscountsTable } from "./discounts-table.client";

interface DiscountsListClientProps {
    initialDiscounts: IDiscount[];
    initialTotal: number;
    locale: string;
}

const INITIAL_COLUMNS_CONFIG = [
    { id: 'code', label: 'table.code', align: 'left' as const },
    { id: 'name', label: 'table.name', align: 'left' as const },
    { id: 'type', label: 'table.type', align: 'center' as const },
    { id: 'amount', label: 'table.amount', align: 'center' as const },
    { id: 'status', label: 'table.status', align: 'center' as const },
    { id: 'actions', label: 'table.actions', align: 'right' as const },
];

export function DiscountsListClient({
    initialDiscounts,
    initialTotal,
    locale
}: DiscountsListClientProps) {
    const t = useTranslations('Discounts');
    const tPayments = useTranslations('Payments');
    const queryClient = useQueryClient();

    // State
    const [searchQuery, setSearchQuery] = useState("");
    const [filterStatus, setFilterStatus] = useState("all");
    const [filterType, setFilterType] = useState("all");
    const [pageNumber, setPageNumber] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [isEditColumnsOpen, setIsEditColumnsOpen] = useState(false);
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedDiscount, setSelectedDiscount] = useState<IDiscount | null>(null);

    const tableState = useDataTable({
        initialColumns: INITIAL_COLUMNS_CONFIG,
        initialSort: { key: 'created_at', direction: 'desc' }
    });

    // Queries
    const { data: discountsData = { items: initialDiscounts, total: initialTotal }, isLoading } = useQuery({
        queryKey: ['sales', 'discounts'],
        queryFn: SalesService.getDiscounts,
        initialData: { items: initialDiscounts, total: initialTotal },
    });

    const discounts = discountsData.items || [];

    // Mutations
    const deleteMutation = useMutation({
        mutationFn: SalesService.deleteDiscount,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['sales', 'discounts'] });
            setIsDeleteModalOpen(false);
        }
    });

    // Filtering
    const filteredData = useMemo(() => {
        return discounts.filter(d => {
            const matchSearch = d.code?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                d.name?.toLowerCase().includes(searchQuery.toLowerCase());

            const isExpired = d.expires_at && new Date(d.expires_at) < new Date();
            const matchStatus = filterStatus === "all" ||
                (filterStatus === "active" && !isExpired) ||
                (filterStatus === "expired" && isExpired);

            const matchType = filterType === "all" || d.type === filterType;

            const matchDate = (!startDate || !endDate) || (
                d.created_at &&
                new Date(d.created_at) >= new Date(startDate) &&
                new Date(d.created_at) <= new Date(endDate + 'T23:59:59')
            );

            return matchSearch && matchStatus && matchType && matchDate;
        });
    }, [discounts, searchQuery, filterStatus, filterType, startDate, endDate]);

    const paginatedData = filteredData.slice((pageNumber - 1) * pageSize, pageNumber * pageSize);

    return (
        <LiveModeGuard>
            <div className="space-y-8 pb-20 pt-6  max-w-8xl mx-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div className="space-y-1.5">
                        <h1 className="text-xl  text-zinc-900 dark:text-zinc-200 tracking-tight">
                            {t('title.list')}
                        </h1>
                        <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400  max-w-2xl leading-relaxed">
                            {t('title.listDesc')}
                        </p>
                    </div>
                </div>

                {/* Toolbar */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 w-full">
                    <div className="flex items-center gap-3">
                        <DataTableViewOptions
                            columns={INITIAL_COLUMNS_CONFIG}
                            visibleColumns={tableState.visibleColumns}
                            onToggleVisibility={tableState.toggleVisibility}
                            isOpen={isEditColumnsOpen}
                            onToggleOpen={() => setIsEditColumnsOpen(!isEditColumnsOpen)}
                            onClose={() => setIsEditColumnsOpen(false)}
                            bt={t}
                            align="left"
                        />
                        <DiscountFilters
                            searchQuery={searchQuery}
                            onSearchChange={setSearchQuery}
                            filterStatus={filterStatus}
                            onStatusChange={setFilterStatus}
                            filterType={filterType}
                            onTypeChange={setFilterType}
                            isFilterOpen={isFilterOpen}
                            setIsFilterOpen={setIsFilterOpen}
                            align="left"
                        />
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        <DateRangePicker
                            startDate={startDate}
                            endDate={endDate}
                            onApply={(start, end) => { setStartDate(start); setEndDate(end); }}
                            onClear={() => { setStartDate(""); setEndDate(""); }}
                            t={tPayments}
                        />
                        <Link
                            href="/sales/discounts/create"
                            className="inline-flex items-center font-semibold px-3 py-2 bg-[#111] dark:bg-zinc-50 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-zinc-200 dark:text-black rounded-lg  transition-all active:scale-95 shadow-lg shadow-zinc-500/10 dark:shadow-none"
                        >
                            {t('actions.create')}
                        </Link>
                    </div>
                </div>

                <DiscountsTable
                    discounts={paginatedData}
                    tableState={tableState}
                    loading={isLoading}
                    onDelete={(d) => {
                        setSelectedDiscount(d);
                        setIsDeleteModalOpen(true);
                    }}
                    pagination={{
                        pageSize,
                        setPageSize,
                        pageNumber,
                        setPageNumber,
                        totalCount: filteredData.length
                    }}
                />

                <ConfirmModal
                    isOpen={isDeleteModalOpen}
                    onClose={() => setIsDeleteModalOpen(false)}
                    onConfirm={() => selectedDiscount && deleteMutation.mutate(selectedDiscount.discount_id)}
                    title={t('actions.delete') + " " + (selectedDiscount?.code || t('table.discount'))}
                    description={t('actions.deleteConfirm')}
                    confirmText={t('actions.deletePermanently')}
                    isDestructive={true}
                    isLoading={deleteMutation.isPending}
                />
            </div>
        </LiveModeGuard>
    );
}

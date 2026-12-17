"use client";

import { useState, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
    FileDown, X
} from "lucide-react";
import { useTranslations } from "next-intl";
import { AnimatePresence } from "framer-motion";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterDropdown, FilterActions } from "@/components/ui/FilterDropdown";
import { DateRangePicker } from "@/components/ui/DateRangePicker";
import { DataTableViewOptions, useDataTable } from "@/components/ui/data-table";
import { ReportModal } from "@/components/ui/ReportModal";
import { BuildReportButton } from "@/components/ui/BuildReportButton";
import { RefundModal } from "@/features/transactions/components/refunds/refund-modal.client";
import { Select } from "@/components/ui/Select";
import LiveModeGuard from "@/components/auth/LiveModeGuard";
import { TransactionsService } from "../../services/transactions.service";
import { IPayment } from "../../types";
import { PaymentsTable } from "./payments-table.client";

interface PaymentsListClientProps {
    initialPayments: IPayment[];
    initialTotalCount: number;
    locale: string;
}

const INITIAL_COLUMNS_CONFIG = [
    { id: 'customer', label: 'table.customer', align: 'left' as const },
    { id: 'id', label: 'table.id', align: 'left' as const },
    { id: 'amount', label: 'table.amount', align: 'left' as const },
    { id: 'pricingType', label: 'table.pricingType', align: 'left' as const },
    { id: 'status', label: 'table.status', align: 'center' as const },
    { id: 'refund', label: 'table.refund', align: 'right' as const, hideMenu: true },
    { id: 'created_at', label: 'table.date', align: 'left' as const },
];

export function PaymentsListClient({
    initialPayments,
    initialTotalCount,
    locale
}: PaymentsListClientProps) {
    const t = useTranslations('Payments');
    const queryClient = useQueryClient();

    // States
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [internalStatusFilter, setInternalStatusFilter] = useState("all");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [pageNumber, setPageNumber] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [isEditColumnsOpen, setIsEditColumnsOpen] = useState(false);
    const [isReportModalOpen, setIsReportModalOpen] = useState(false);
    const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);
    const [selectedPaymentForRefund, setSelectedPaymentForRefund] = useState<IPayment | null>(null);
    const [reportFilters, setReportFilters] = useState({
        method: 'all',
        status: 'all',
        country: 'all'
    });

    const tableState = useDataTable({
        initialColumns: INITIAL_COLUMNS_CONFIG,
        initialSort: { key: 'created_at', direction: 'desc' }
    });

    // Query Params
    const queryParams = useMemo(() => {
        const params = new URLSearchParams();
        if (statusFilter !== "all") params.append("status", statusFilter);
        if (startDate) params.append("createdAtGte", new Date(startDate).toISOString());
        if (endDate) {
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);
            params.append("createdAtLte", end.toISOString());
        }
        params.append("pageNumber", pageNumber.toString());
        params.append("pageSize", pageSize.toString());
        return params;
    }, [statusFilter, startDate, endDate, pageNumber, pageSize]);

    // Queries
    const isInitialRender = statusFilter === "all" && !startDate && !endDate && pageNumber === 1 && pageSize === 10;

    const { data, isLoading } = useQuery({
        queryKey: ['transactions', 'payments', queryParams.toString()],
        queryFn: () => TransactionsService.getPayments(queryParams),
        initialData: isInitialRender ? { items: initialPayments, total_count: initialTotalCount } : undefined,
    });

    const allPayments = data?.items || [];
    // Client-side slice fallback in case backend ignores pageSize
    const payments = allPayments.length > pageSize ? allPayments.slice(0, pageSize) : allPayments;
    const totalCount = data?.total_count || 0;

    // Mutation for Report
    const downloadReport = async (start: string, end: string) => {
        const params = new URLSearchParams();
        if (start) params.append("createdAtGte", new Date(start).toISOString());
        if (end) {
            const e = new Date(end);
            e.setHours(23, 59, 59, 999);
            params.append("createdAtLte", e.toISOString());
        }
        if (reportFilters.method !== 'all') params.append("method", reportFilters.method);
        if (reportFilters.status !== 'all') params.append("status", reportFilters.status);

        try {
            const res = await TransactionsService.buildReport(params);
            const blob = new Blob([res], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `payments_report_${Date.now()}.csv`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error("Failed to download report", error);
        }
    };

    return (
        <LiveModeGuard>
            <div className="space-y-8 pb-20 pt-4">

                {/* Header */}
                <div className="flex flex-col gap-1">
                    <h1 className="text-xl text-black dark:text-zinc-200 tracking-tight">{t('title')}</h1>
                    <p className="text-zinc-600 dark:text-zinc-400">{t('subtitle')}</p>
                </div>

                {/* Toolbar */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
                        <div className="w-full sm:w-72">
                            <SearchInput
                                placeholder={t('filters.search')}
                                value={search}
                                onChange={setSearch}
                            />
                        </div>
                        <div className="w-full sm:w-auto">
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
                    <div className="flex flex-wrap items-center gap-3">

                        <FilterDropdown
                            isOpen={isFilterOpen}
                            onToggle={() => setIsFilterOpen(!isFilterOpen)}
                            onClose={() => setIsFilterOpen(false)}
                            label={t('actions.filters')}
                            hasActiveFilters={statusFilter !== 'all'}
                            width="w-72"
                        >
                            <div>
                                <h4 className="text-zinc-400 mb-3">{t('filters.filterBy')}</h4>
                                <div className="space-y-3">
                                    {[
                                        { id: "processing", label: t('status.processing') },
                                        { id: "succeeded", label: t('status.succeeded') },
                                        { id: "failed", label: t('status.failed') },
                                        { id: "requires_payment_method", label: t('status.requires_payment_method') },
                                        { id: "requires_customer_action", label: t('status.requires_customer_action') }
                                    ].map((s) => (
                                        <label key={s.id} className="flex items-center gap-3 cursor-pointer group">
                                            <input
                                                type="radio"
                                                name="status"
                                                checked={internalStatusFilter === s.id}
                                                onChange={() => setInternalStatusFilter(s.id)}
                                                className="hidden"
                                            />
                                            <div className={`w-5 h-5 rounded-full border-2 ${internalStatusFilter === s.id ? 'border-zinc-900 dark:border-white' : 'border-zinc-200 dark:border-white/10'} flex items-center justify-center transition-all bg-white dark:bg-[#111]`}>
                                                {internalStatusFilter === s.id && <div className="w-2 h-2 rounded-full bg-zinc-900 dark:bg-zinc-200" />}
                                            </div>
                                            <span className="text-zinc-600 dark:text-zinc-300 group-hover:text-black dark:group-hover:text-zinc-200 transition-colors">{s.label}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                            <FilterActions
                                onClear={() => { setInternalStatusFilter("all"); setStatusFilter("all"); setIsFilterOpen(false); }}
                                onApply={() => { setStatusFilter(internalStatusFilter); setIsFilterOpen(false); }}
                                clearLabel={t('actions.clear')}
                                applyLabel={t('actions.filter')}
                            />
                        </FilterDropdown>

                        <DateRangePicker
                            startDate={startDate}
                            endDate={endDate}
                            onApply={(start, end) => { setStartDate(start); setEndDate(end); }}
                            onClear={() => { setStartDate(""); setEndDate(""); }}
                            t={t}
                        />

                        <BuildReportButton
                            onClick={() => setIsReportModalOpen(true)}
                            label={t('actions.buildReport')}
                        />
                    </div>
                </div>

                {/* Active Filters */}
                {(statusFilter !== "all" || startDate || endDate) && (
                    <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2  tracking-[0.2em] text-zinc-400 pl-1 border-l-2 border-zinc-200 dark:border-white/10 mr-2">
                            Active Filters
                        </div>
                        {statusFilter !== "all" && (
                            <div className="group flex items-center gap-2 px-3 py-1.5 bg-zinc-100 dark:bg-zinc-200/5 border border-zinc-200 dark:border-white/10 rounded-full">
                                <span className="text-zinc-600 dark:text-zinc-300">{t('filters.status')}:</span>
                                <span className=" text-zinc-900 dark:text-zinc-200">{t(`status.${statusFilter}`)}</span>
                                <button onClick={() => { setStatusFilter("all"); setInternalStatusFilter("all"); }}>
                                    <X className="w-3.5 h-3.5 text-zinc-400" />
                                </button>
                            </div>
                        )}
                        <button
                            onClick={() => { setStatusFilter("all"); setInternalStatusFilter("all"); setStartDate(""); setEndDate(""); }}
                            className="text-zinc-400 hover:text-black dark:hover:text-zinc-200 transition-colors underline underline-offset-4 ml-2"
                        >
                            Clear All
                        </button>
                    </div>
                )}

                {/* Table */}
                <PaymentsTable
                    payments={payments}
                    tableState={tableState}
                    loading={isLoading}
                    onInitiateRefund={(p) => {
                        setSelectedPaymentForRefund(p);
                        setIsRefundModalOpen(true);
                    }}
                    pagination={{
                        pageSize,
                        setPageSize,
                        pageNumber,
                        setPageNumber,
                        totalCount
                    }}
                />

                {/* Modals */}
                <AnimatePresence>
                    {isReportModalOpen && (
                        <ReportModal
                            title={t('reports.title')}
                            subtitle={t('reports.subtitle')}
                            onClose={() => setIsReportModalOpen(false)}
                            t={t}
                            onDownload={downloadReport}
                        >
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                                <div className="space-y-4">
                                    <label className=" text-zinc-400">{t('reports.sections.paymentMethod')}</label>
                                    <Select
                                        className="mt-3"
                                        value={reportFilters.method}
                                        onChange={(val) => setReportFilters({ ...reportFilters, method: val })}
                                        options={[
                                            { value: 'all', label: t('reports.methods.all') },
                                            { value: 'card', label: t('reports.methods.card') },
                                            { value: 'wallets', label: t('reports.methods.wallets') }
                                        ]}
                                    />
                                </div>
                                <div className="space-y-4">
                                    <label className=" text-zinc-400">{t('reports.sections.status')}</label>
                                    <Select
                                        className="mt-3"
                                        value={reportFilters.status}
                                        onChange={(val) => setReportFilters({ ...reportFilters, status: val })}
                                        options={[
                                            { value: 'all', label: t('reports.methods.all') },
                                            { value: 'succeeded', label: t('status.succeeded') },
                                            { value: 'failed', label: t('status.failed') }
                                        ]}
                                    />
                                </div>
                            </div>
                        </ReportModal>
                    )}
                </AnimatePresence>

                <AnimatePresence>
                    {isRefundModalOpen && selectedPaymentForRefund && (
                        <RefundModal
                            payment={selectedPaymentForRefund}
                            onClose={() => { setIsRefundModalOpen(false); setSelectedPaymentForRefund(null); }}
                            onSuccess={() => { setIsRefundModalOpen(false); setSelectedPaymentForRefund(null); queryClient.invalidateQueries({ queryKey: ['transactions', 'payments'] }); }}
                        />
                    )}
                </AnimatePresence>
            </div>
        </LiveModeGuard>
    );
}

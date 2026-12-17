"use client";

import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
    Download, CheckCircle2, X, FileDown, Undo2, Clock, X as CloseIcon, ShieldCheck, FileText, ExternalLink
} from "lucide-react";
import { CopyButton } from "@/components/ui/CopyButton";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "@/i18n/routing";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterDropdown } from "@/components/ui/FilterDropdown";
import { DateRangePicker } from "@/components/ui/DateRangePicker";
import { DataTableViewOptions, useDataTable } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ReportModal } from "@/components/ui/ReportModal";
import { BuildReportButton } from "@/components/ui/BuildReportButton";
import { Select } from "@/components/ui/Select";
import LiveModeGuard from "@/components/auth/LiveModeGuard";
import { TransactionsService } from "../../services/transactions.service";
import { IRefund } from "../../types";
import { RefundsTable } from "./refunds-table.client";

interface RefundsListClientProps {
    initialRefunds: IRefund[];
    initialTotalCount: number;
    locale: string;
}

const INITIAL_COLUMNS_CONFIG = [
    { id: 'refund_id', label: 'table.refundId', align: 'left' as const },
    { id: 'payment_id', label: 'table.paymentId', align: 'left' as const },
    { id: 'amount', label: 'table.amount', align: 'left' as const },
    { id: 'status', label: 'table.status', align: 'center' as const },
    { id: 'created_at', label: 'table.date', align: 'right' as const },
];

export function RefundsListClient({
    initialRefunds,
    initialTotalCount,
    locale
}: RefundsListClientProps) {
    const t = useTranslations('Payments');
    const rt = useTranslations('Refunds');
    const router = useRouter();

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
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);
    const [selectedRefund, setSelectedRefund] = useState<IRefund | null>(null);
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
        queryKey: ['transactions', 'refunds', queryParams.toString()],
        queryFn: () => TransactionsService.getRefunds(queryParams),
        initialData: isInitialRender ? { items: initialRefunds, total_count: initialTotalCount } : undefined,
    });

    const allRefunds = data?.items || [];
    // Client-side slice fallback
    const refunds = allRefunds.length > pageSize ? allRefunds.slice(0, pageSize) : allRefunds;
    const totalCount = data?.total_count || 0;

    return (
        <LiveModeGuard>
            <div className="space-y-8 pb-20 pt-4">
                <div className="flex flex-col gap-1">
                    <h1 className="text-xl  text-black dark:text-zinc-200 tracking-tight">{rt('title')}</h1>
                    <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400  tracking-tight">{rt('subtitle')}</p>
                </div>

                {/* Toolbar */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
                        <div className="w-full sm:w-72">
                            <SearchInput
                                placeholder={rt('filters.search')}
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
                                bt={rt}
                            />
                        </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">

                        <FilterDropdown
                            isOpen={isFilterOpen}
                            onToggle={() => setIsFilterOpen(!isFilterOpen)}
                            onClose={() => setIsFilterOpen(false)}
                            label={rt('filters.filterBy')}
                            hasActiveFilters={statusFilter !== 'all'}
                            width="w-64"
                        >
                            <div className="space-y-4">
                                <h4 className=" text-zinc-900 dark:text-zinc-50">{rt('filters.filterBy')}</h4>
                                <div className="space-y-3">
                                    {[
                                        { id: "all", label: rt('filters.allStatuses') },
                                        { id: "succeeded", label: rt('filters.succeeded') },
                                        { id: "pending", label: rt('filters.pending') },
                                        { id: "failed", label: rt('filters.failed') },
                                        { id: "review", label: rt('filters.review') }
                                    ].map((s) => (
                                        <label key={s.id} className="flex items-center gap-3 cursor-pointer group py-1">
                                            <input
                                                type="radio"
                                                name="status"
                                                checked={internalStatusFilter === s.id}
                                                onChange={() => setInternalStatusFilter(s.id)}
                                                className="hidden"
                                            />
                                            <div className={`w-4 h-4 rounded-full border ${internalStatusFilter === s.id ? 'border-zinc-900 dark:border-zinc-200' : 'border-zinc-300 dark:border-zinc-700'} flex items-center justify-center transition-all bg-white dark:bg-zinc-900`}>
                                                {internalStatusFilter === s.id && <div className="w-2 h-2 rounded-full bg-zinc-900 dark:bg-zinc-200" />}
                                            </div>
                                            <span className=" text-zinc-600 dark:text-zinc-300 group-hover:text-zinc-900 dark:group-hover:text-zinc-200 transition-colors">{s.label}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                            <div className="pt-4 mt-4 border-t border-zinc-100 dark:border-zinc-800 flex gap-2">
                                <button
                                    onClick={() => { setInternalStatusFilter("all"); setStatusFilter("all"); setIsFilterOpen(false); }}
                                    className="flex-1 py-2  text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 rounded-lg transition-all"
                                >
                                    {rt('filters.clear')}
                                </button>
                                <button
                                    onClick={() => { setStatusFilter(internalStatusFilter); setIsFilterOpen(false); }}
                                    className="flex-1 py-2 bg-zinc-900 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-900 rounded-lg  transition-all "
                                >
                                    {rt('filters.apply')}
                                </button>
                            </div>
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

                <RefundsTable
                    refunds={refunds}
                    tableState={tableState}
                    loading={isLoading}
                    onRowClick={(r) => {
                        setSelectedRefund(r);
                        setIsDetailsOpen(true);
                    }}
                    pagination={{
                        pageSize,
                        setPageSize,
                        pageNumber,
                        setPageNumber,
                        totalCount
                    }}
                />

                {/* Side Detail Panel */}
                <AnimatePresence>
                    {isDetailsOpen && selectedRefund && (
                        <div className="fixed inset-0 z-[60] flex items-center justify-end p-4">
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setIsDetailsOpen(false)}
                                className="absolute inset-0 bg-black/40 backdrop-blur-[4px]"
                            />
                            <motion.div
                                initial={{ x: "100%", opacity: 0.5 }}
                                animate={{ x: 0, opacity: 1 }}
                                exit={{ x: "100%", opacity: 0.5 }}
                                transition={{ type: "spring", damping: 30, stiffness: 300 }}
                                className="relative w-full max-w-lg bg-white dark:bg-[#0d0d0d] h-full rounded-xl shadow-2xl overflow-hidden border border-zinc-200 dark:border-white/10 flex flex-col"
                            >
                                <div className="p-3 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/50 dark:bg-zinc-200/[0.02]">
                                    <div>
                                        <h3 className="text-base  text-zinc-900 dark:text-zinc-200 tracking-tight">{rt('details.title')}</h3>
                                        <div className="flex items-center gap-2 mt-0.5 group/copy">
                                            <span className=" text-zinc-400 ">{selectedRefund.refund_id}</span>
                                            <CopyButton value={selectedRefund.refund_id} />
                                        </div>
                                    </div>
                                    <button onClick={() => setIsDetailsOpen(false)} className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-all group">
                                        <CloseIcon className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-200" />
                                    </button>
                                </div>

                                <div className="flex-1 overflow-y-auto p-5 space-y-8 custom-scrollbar">
                                    <div className="flex flex-col items-center text-center space-y-4 py-6 rounded-xl bg-gradient-to-b from-zinc-50/50 to-transparent dark:from-white/[0.02] dark:to-transparent border border-zinc-100/50 dark:border-zinc-800/50">
                                        <div className="flex items-center gap-2.5">
                                            <StatusBadge status={selectedRefund.status} t={t} />
                                        </div>
                                        <div className="space-y-1">
                                            <h2 className="text-xl  text-zinc-900 dark:text-zinc-200 tracking-tight">
                                                {selectedRefund.amount.toLocaleString('en-US', { style: 'currency', currency: selectedRefund.currency || 'USD' })}
                                            </h2>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <h4 className=" text-zinc-400 flex items-center gap-2 px-0.5">
                                            <ShieldCheck className="w-3.5 h-3.5" />
                                            {rt('details.identity')}
                                        </h4>
                                        <div className="p-2 rounded-lg border border-zinc-100 dark:border-zinc-800 cursor-pointer hover:border-zinc-300 dark:hover:border-zinc-700 transition-all group" onClick={() => router.push(`/transactions/payments/${selectedRefund.payment_id}`)}>
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-4">
                                                    <div className="p-2 rounded-lg bg-zinc-50 dark:bg-zinc-800">
                                                        <FileText className="w-4 h-4 text-zinc-400" />
                                                    </div>
                                                    <div>
                                                        <p className=" text-zinc-400 ">{rt('details.paymentId')}</p>
                                                        <p className="  text-zinc-900 dark:text-zinc-200 mt-0.5">{selectedRefund.payment_id}</p>
                                                    </div>
                                                </div>
                                                <ExternalLink className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-200 transition-colors" />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <h4 className=" text-zinc-400 flex items-center gap-2 px-0.5">
                                            <Clock className="w-3.5 h-3.5" />
                                            {rt('details.timeline')}
                                        </h4>
                                        <div className="relative pl-5 space-y-6 before:absolute before:left-[9px] before:top-2 before:bottom-2 before:w-[1px] before:bg-zinc-100 dark:before:bg-white/5">
                                            <div className="relative">
                                                <div className="absolute -left-[15px] top-1.5 w-1.5 h-1.5 rounded-full bg-emerald-500 ring-4 ring-emerald-500/10" />
                                                <p className=" text-zinc-900 dark:text-zinc-200">{rt('details.finalized')}</p>
                                                <p className="text-zinc-600 dark:text-zinc-300 mt-0.5">{new Date(selectedRefund.created_at).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => window.open(`/transactions/refunds/${selectedRefund.id}/print`, '_blank')}
                                        className="w-full py-3 bg-zinc-900 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-900 rounded-xl  flex items-center justify-center gap-2 hover:opacity-90 transition-all active:scale-[0.98]  shadow-zinc-200 dark:shadow-none"
                                    >
                                        <Download className="w-4 h-4" />
                                        {rt('actions.officialReceipt')}
                                    </button>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

                {/* Report Modal */}
                <AnimatePresence>
                    {isReportModalOpen && (
                        <ReportModal
                            title={rt('reports.title')}
                            subtitle={rt('reports.subtitle')}
                            onClose={() => setIsReportModalOpen(false)}
                            t={t}
                            onDownload={async (start, end) => {
                                const params = new URLSearchParams();
                                if (start) params.append("createdAtGte", new Date(start).toISOString());
                                if (end) {
                                    const e = new Date(end);
                                    e.setHours(23, 59, 59, 999);
                                    params.append("createdAtLte", e.toISOString());
                                }
                                try {
                                    const res = await TransactionsService.buildReport(params);
                                    const blob = new Blob([res], { type: 'text/csv' });
                                    const url = window.URL.createObjectURL(blob);
                                    const link = document.createElement('a');
                                    link.href = url;
                                    link.setAttribute('download', `refunds_report_${Date.now()}.csv`);
                                    document.body.appendChild(link);
                                    link.click();
                                    link.remove();
                                } catch (error) {
                                    console.error(error);
                                }
                            }}
                        >
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                                <div className="space-y-4">
                                    <label className=" text-zinc-400">{t('reports.sections.paymentMethod')}</label>
                                    <Select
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
                                        value={reportFilters.status}
                                        onChange={(val) => setReportFilters({ ...reportFilters, status: val })}
                                        options={[
                                            { value: 'all', label: t('reports.methods.all') },
                                            { value: 'succeeded', label: rt('filters.succeeded') },
                                            { value: 'failed', label: rt('filters.failed') }
                                        ]}
                                    />
                                </div>
                            </div>
                        </ReportModal>
                    )}
                </AnimatePresence>
            </div>
        </LiveModeGuard>
    );
}

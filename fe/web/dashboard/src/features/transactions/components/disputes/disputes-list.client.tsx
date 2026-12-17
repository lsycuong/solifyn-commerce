"use client";

import { useState, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FileDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "@/i18n/routing";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterDropdown } from "@/components/ui/FilterDropdown";
import { DateRangePicker } from "@/components/ui/DateRangePicker";
import { DataTableViewOptions, useDataTable } from "@/components/ui/data-table";
import { Select } from "@/components/ui/Select";
import { ReportModal } from "@/components/ui/ReportModal";
import { BuildReportButton } from "@/components/ui/BuildReportButton";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { DisputeDetailsSidebar } from "@/features/transactions/components/disputes/dispute-details-sidebar.client";
import { EvidenceModal } from "@/features/transactions/components/disputes/evidence-modal.client";
import LiveModeGuard from "@/components/auth/LiveModeGuard";
import { apiFetch } from "@/lib/api";
import { TransactionsService } from "../../services/transactions.service";
import { IDispute } from "../../types";
import { DisputesTable } from "./disputes-table.client";

interface DisputesListClientProps {
    initialDisputes: IDispute[];
    initialAlerts: IDispute[];
    locale: string;
}

const DISPUTE_COLUMNS_CONFIG = [
    { id: 'dispute_id', label: 'table.disputeId', align: 'left' as const },
    { id: 'status', label: 'table.status', align: 'center' as const },
    { id: 'amount', label: 'table.amount', align: 'left' as const },
    { id: 'payment_id', label: 'table.paymentId', align: 'left' as const },
    { id: 'needs_response_by', label: 'table.needsResponseBy', align: 'left' as const },
    { id: 'created_at', label: 'table.date', align: 'left' as const },
];

const ALERT_COLUMNS_CONFIG = [
    { id: 'dispute_id', label: 'table.alertId', align: 'left' as const },
    { id: 'status', label: 'table.status', align: 'center' as const },
    { id: 'amount', label: 'table.amount', align: 'left' as const },
    { id: 'payment_id', label: 'table.paymentId', align: 'left' as const },
    { id: 'needs_response_by', label: 'table.needsResponseBy', align: 'left' as const },
    { id: 'created_at', label: 'table.date', align: 'left' as const },
];

export function DisputesListClient({
    initialDisputes,
    initialAlerts,
}: DisputesListClientProps) {
    const t = useTranslations('Disputes');
    const pt = useTranslations('Payments');
    const router = useRouter();
    const queryClient = useQueryClient();

    // States
    const [activeTab, setActiveTab] = useState<"disputes" | "alerts">("disputes");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [stageFilter, setStageFilter] = useState("all");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [pageNumber, setPageNumber] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [isEditColumnsOpen, setIsEditColumnsOpen] = useState(false);
    const [isReportModalOpen, setIsReportModalOpen] = useState(false);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);
    const [isEvidenceModalOpen, setIsEvidenceModalOpen] = useState(false);
    const [selectedDispute, setSelectedDispute] = useState<any>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isConfirmSubmitOpen, setIsConfirmSubmitOpen] = useState(false);
    const [apiError, setApiError] = useState<string | null>(null);
    const [apiSuccess, setApiSuccess] = useState<string | null>(null);

    const [reportFilters, setReportFilters] = useState({
        method: 'all',
        status: 'all',
        country: 'all'
    });

    const [evidenceForm, setEvidenceForm] = useState({
        customer_name: "",
        customer_email_address: "",
        billing_address: "",
        product_description: "",
        service_date: "",
        access_activity_log: "",
        refund_policy_disclosure: "",
        refund_refusal_explanation: "",
        cancellation_policy_disclosure: "",
        notes: "",
        cancellation_policy_attachment: null as any,
        customer_communication_attachment: null as any,
        refund_policy_attachment: null as any,
        uncategorized_attachment: null as any,
    });

    const tableState = useDataTable({
        initialColumns: DISPUTE_COLUMNS_CONFIG,
        initialSort: { key: 'created_at', direction: 'desc' }
    });

    // Query Params
    const queryParams = useMemo(() => {
        const params = new URLSearchParams();
        params.append("type", activeTab === "disputes" ? "dispute" : "alert");
        if (statusFilter !== "all") params.append("status", statusFilter);
        if (startDate) params.append("createdAtGte", new Date(startDate).toISOString());
        if (endDate) {
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);
            params.append("createdAtLte", end.toISOString());
        }
        params.append("page", pageNumber.toString());
        params.append("pageSize", pageSize.toString());
        return params;
    }, [activeTab, statusFilter, startDate, endDate, pageNumber, pageSize]);

    // Queries
    const isInitialRender = statusFilter === "all" && !startDate && !endDate && pageNumber === 1 && pageSize === 10;

    const { data, isLoading } = useQuery({
        queryKey: ['transactions', 'disputes', queryParams.toString()],
        queryFn: () => TransactionsService.getDisputes(queryParams),
        initialData: isInitialRender ? { items: activeTab === 'disputes' ? initialDisputes : initialAlerts, total_count: activeTab === 'disputes' ? initialDisputes.length : initialAlerts.length } : undefined,
    });

    const allDisputes = data?.items || [];
    const disputes = allDisputes.length > pageSize ? allDisputes.slice(0, pageSize) : allDisputes;

    const currentData = disputes || [];

    const handleUpdateEvidence = async () => {
        if (!selectedDispute) return;
        setIsSubmitting(true);
        setApiError(null);
        setApiSuccess(null);
        try {
            const res = await apiFetch(`/transactions/disputes/${selectedDispute.id}/evidence`, {
                method: 'PATCH',
                body: JSON.stringify(evidenceForm)
            });
            setSelectedDispute(res);
            queryClient.invalidateQueries({ queryKey: ['transactions', 'disputes'] });
            setApiSuccess(t('messages.draftSaved'));
            setTimeout(() => setApiSuccess(null), 3000);
        } catch (error: any) {
            setApiError(error.message || t('evidenceModal.failedToUpdate'));
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSubmitEvidence = async () => {
        setIsConfirmSubmitOpen(true);
    };

    const handleConfirmSubmitEvidence = async () => {
        if (!selectedDispute) return;
        setIsSubmitting(true);
        setApiError(null);
        setApiSuccess(null);
        try {
            const res = await apiFetch(`/transactions/disputes/${selectedDispute.id}/submit`, {
                method: 'POST'
            });
            setSelectedDispute(res);
            queryClient.invalidateQueries({ queryKey: ['transactions', 'disputes'] });
            setApiSuccess(t('messages.evidenceSubmitted'));
            setTimeout(() => {
                setApiSuccess(null);
                setIsEvidenceModalOpen(false);
            }, 2000);
        } catch (error: any) {
            setApiError(error.message || t('evidenceModal.failedToSubmit'));
        } finally {
            setIsSubmitting(false);
            setIsConfirmSubmitOpen(false);
        }
    };

    const openEvidenceModal = (item: any) => {
        setSelectedDispute(item);
        setApiError(null);
        setApiSuccess(null);
        const raw = item.rawWhopData || {};
        setEvidenceForm({
            customer_name: raw.customer_name || "",
            customer_email_address: raw.customer_email_address || "",
            billing_address: raw.billing_address || "",
            product_description: raw.product_description || "",
            service_date: raw.service_date || "",
            access_activity_log: raw.access_activity_log || "",
            refund_policy_disclosure: raw.refund_policy_disclosure || "",
            refund_refusal_explanation: raw.refund_refusal_explanation || "",
            cancellation_policy_disclosure: raw.cancellation_policy_disclosure || "",
            notes: raw.notes || "",
            cancellation_policy_attachment: raw.cancellation_policy_attachment || null,
            customer_communication_attachment: raw.customer_communication_attachment || null,
            refund_policy_attachment: raw.refund_policy_attachment || null,
            uncategorized_attachment: raw.uncategorized_attachment || null,
        });
        setIsEvidenceModalOpen(true);
    };

    // Filtered & Sorted
    const filteredAndSortedData = useMemo(() => {
        let result = currentData.filter((d: any) =>
            d.whopId?.toLowerCase().includes(search.toLowerCase()) ||
            d.payment?.whopId?.toLowerCase().includes(search.toLowerCase())
        );

        if (tableState.sortConfig.key) {
            result.sort((a: any, b: any) => {
                const key = tableState.sortConfig.key;
                let aVal = a[key === 'created_at' ? 'createdAt' : key];
                let bVal = b[key === 'created_at' ? 'createdAt' : key];
                if (key === 'amount') {
                    aVal = parseFloat(a.amount);
                    bVal = parseFloat(b.amount);
                }
                if (aVal < bVal) return tableState.sortConfig.direction === 'asc' ? -1 : 1;
                if (aVal > bVal) return tableState.sortConfig.direction === 'asc' ? 1 : -1;
                return 0;
            });
        }
        return result;
    }, [currentData, search, tableState.sortConfig]);

    const paginatedData = filteredAndSortedData.slice((pageNumber - 1) * pageSize, pageNumber * pageSize);

    return (
        <LiveModeGuard>
            <div className="space-y-8 pb-20 pt-4">

                <div className="flex flex-col gap-6">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-xl  text-black dark:text-zinc-200 tracking-tight">{t('title')}</h1>
                            <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400  tracking-tight">{t('subtitle')}</p>
                        </div>
                    </div>

                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-3">
                            <SearchInput placeholder={t('filters.search')} value={search} onChange={setSearch} />

                            {activeTab === 'disputes' && (
                                <FilterDropdown
                                    isOpen={isFilterOpen}
                                    onToggle={() => setIsFilterOpen(!isFilterOpen)}
                                    onClose={() => setIsFilterOpen(false)}
                                    label={pt('actions.filters')}
                                    hasActiveFilters={statusFilter !== 'all' || stageFilter !== 'all'}
                                    width="w-72"
                                >
                                    <div className="space-y-4">
                                        <h4 className="text-zinc-400 mb-2">{t('filters.status')}</h4>
                                        <Select
                                            value={statusFilter}
                                            onChange={(val) => setStatusFilter(val)}
                                            options={[
                                                { value: 'all', label: t('filters.all') },
                                                { value: 'needs_response', label: t('status.needs_response') },
                                                { value: 'under_review', label: t('status.under_review') },
                                                { value: 'won', label: t('status.won') },
                                                { value: 'lost', label: t('status.lost') }
                                            ]}
                                        />
                                    </div>
                                    <div className="pt-4 mt-6 border-t border-zinc-100 dark:border-zinc-800 flex flex-col">
                                        <button
                                            onClick={() => { setStatusFilter("all"); setStageFilter("all"); setIsFilterOpen(false); }}
                                            className="w-full py-2  text-zinc-600 dark:text-zinc-300 hover:text-black dark:hover:text-zinc-200 rounded-lg transition-all"
                                        >
                                            {pt('actions.clear')}
                                        </button>
                                    </div>
                                </FilterDropdown>
                            )}

                            <DateRangePicker
                                startDate={startDate}
                                endDate={endDate}
                                onApply={(start, end) => { setStartDate(start); setEndDate(end); }}
                                onClear={() => { setStartDate(""); setEndDate(""); }}
                                t={pt}
                            />

                            <DataTableViewOptions
                                columns={activeTab === 'disputes' ? DISPUTE_COLUMNS_CONFIG : ALERT_COLUMNS_CONFIG}
                                visibleColumns={tableState.visibleColumns}
                                onToggleVisibility={tableState.toggleVisibility}
                                isOpen={isEditColumnsOpen}
                                onToggleOpen={() => setIsEditColumnsOpen(!isEditColumnsOpen)}
                                onClose={() => setIsEditColumnsOpen(false)}
                                bt={t}
                            />

                            <BuildReportButton
                                onClick={() => setIsReportModalOpen(true)}
                                label={t('actions.buildReport')}
                            />
                        </div>

                        <div className="flex w-full lg:w-auto items-center gap-1 p-1 bg-zinc-100 dark:bg-zinc-200/5 rounded-lg border border-zinc-200 dark:border-zinc-800">
                            <button
                                onClick={() => setActiveTab("disputes")}
                                className={`relative flex-1 lg:flex-none px-4 py-1.5 text-xs  rounded-md transition-colors ${activeTab === "disputes" ? "text-black dark:text-zinc-200" : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-700 dark:hover:text-zinc-300"}`}
                            >
                                <span className="relative z-10">{t('tabs.disputes')}</span>
                                {activeTab === "disputes" && (
                                    <motion.div layoutId="activeTab" className="absolute inset-0 bg-white dark:bg-zinc-200/10 rounded-md " />
                                )}
                            </button>
                            <button
                                onClick={() => setActiveTab("alerts")}
                                className={`relative flex-1 lg:flex-none px-4 py-1.5 text-xs  rounded-md transition-colors ${activeTab === "alerts" ? "text-black dark:text-zinc-200" : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-700 dark:hover:text-zinc-300"}`}
                            >
                                <span className="relative z-10 flex items-center justify-center">
                                    {t('tabs.alerts')}
                                    {initialAlerts.length > 0 && (
                                        <span className="ml-2 px-1.5 py-0.5 bg-emerald-500 text-zinc-200 rounded-full leading-none flex items-center justify-center min-w-[16px] h-[16px]">
                                            {initialAlerts.length}
                                        </span>
                                    )}
                                </span>
                                {activeTab === "alerts" && (
                                    <motion.div layoutId="activeTab" className="absolute inset-0 bg-white dark:bg-zinc-200/10 rounded-md " />
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                <DisputesTable
                    disputes={paginatedData}
                    tableState={tableState}
                    loading={isLoading}
                    activeTab={activeTab}
                    onRowClick={(item) => { setSelectedDispute(item); setIsDetailsOpen(true); }}
                    pagination={{
                        pageSize,
                        setPageSize,
                        pageNumber,
                        setPageNumber,
                        totalCount: filteredAndSortedData.length
                    }}
                />

                <DisputeDetailsSidebar
                    isOpen={isDetailsOpen}
                    onClose={() => setIsDetailsOpen(false)}
                    selectedDispute={selectedDispute}
                    t={t}
                    router={router}
                    onUpdateEvidence={openEvidenceModal}
                />

                <EvidenceModal
                    isOpen={isEvidenceModalOpen}
                    onClose={() => setIsEvidenceModalOpen(false)}
                    isSubmitting={isSubmitting}
                    evidenceForm={evidenceForm}
                    setEvidenceForm={setEvidenceForm}
                    onUpdate={handleUpdateEvidence}
                    onSubmit={handleSubmitEvidence}
                    apiError={apiError}
                    apiSuccess={apiSuccess}
                />

                <AnimatePresence>
                    {isReportModalOpen && (
                        <ReportModal
                            title={t('reports.title')}
                            subtitle={t('reports.subtitle')}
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
                                    const res = await apiFetch(`/transactions/disputes/report?${params.toString()}`, {
                                        method: 'GET',
                                        responseType: 'text'
                                    });
                                    const blob = new Blob([res], { type: 'text/csv' });
                                    const url = window.URL.createObjectURL(blob);
                                    const link = document.createElement('a');
                                    link.href = url;
                                    link.setAttribute('download', `disputes_report_${Date.now()}.csv`);
                                    document.body.appendChild(link);
                                    link.click();
                                    link.remove();
                                } catch (error) { console.error(error); }
                            }}
                        >
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                <div className="space-y-4">
                                    <label className=" text-zinc-400">{t('reports.sections.status')}</label>
                                    <Select
                                        value={reportFilters.status}
                                        onChange={(val) => setReportFilters({ ...reportFilters, status: val })}
                                        options={[
                                            { value: 'all', label: t('reports.methods.all') },
                                            { value: 'needs_response', label: t('status.needs_response') },
                                            { value: 'under_review', label: t('status.under_review') },
                                            { value: 'won', label: t('status.won') }
                                        ]}
                                    />
                                </div>
                            </div>
                        </ReportModal>
                    )}
                </AnimatePresence>
                <ConfirmModal
                    isOpen={isConfirmSubmitOpen}
                    onClose={() => setIsConfirmSubmitOpen(false)}
                    onConfirm={handleConfirmSubmitEvidence}
                    title={t('evidenceModal.confirmSubmitTitle') || "Submit Evidence?"}
                    description={t('evidenceModal.confirmSubmit')}
                    isDestructive={false}
                    isLoading={isSubmitting}
                />
            </div>
        </LiveModeGuard>
    );
}

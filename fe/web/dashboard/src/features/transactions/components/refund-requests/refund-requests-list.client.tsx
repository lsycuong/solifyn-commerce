"use client";

import { useState, useMemo } from "react";
import {
    X, Clock, AlertCircle, FileText, Check, Ban, ExternalLink, Loader2, Send, User
} from "lucide-react";
import { CopyButton } from "@/components/ui/CopyButton";
import { EvidenceUploadZone } from "@/components/ui/EvidenceUploadZone";
import { useR2Upload } from "@/hooks/use-r2-upload";
import { motion, AnimatePresence } from "framer-motion";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterDropdown } from "@/components/ui/FilterDropdown";
import { DataTable, ColumnDef, useDataTable } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { DetailedDate } from "@/components/ui/DetailedDate";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";
import { useRouter } from "@/i18n/routing";
import { useTranslations } from "next-intl";

interface RefundRequest {
    id: string;
    paymentId: string;
    businessId: string;
    reason: string;
    description: string;
    evidenceUrls: string[];
    status: string; // PENDING, APPROVED, REJECTED
    createdAt: string;
    updatedAt: string;
    payment: {
        id: string;
        whopId?: string;
        amount: number;
        currency: string;
        customerEmail?: string;
        customerName?: string;
    };
}

interface RefundRequestsListClientProps {
    initialRequests: RefundRequest[];
    locale: string;
}

export function RefundRequestsListClient({
    initialRequests,
    locale
}: RefundRequestsListClientProps) {
    const router = useRouter();

    const [requests, setRequests] = useState<RefundRequest[]>(initialRequests);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [internalStatusFilter, setInternalStatusFilter] = useState("all");
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState<RefundRequest | null>(null);
    const [actionLoading, setActionLoading] = useState<string | null>(null); // 'APPROVE' | 'REJECT' | etc.

    // Case Message States
    const [messages, setMessages] = useState<any[]>([]);
    const [messagesLoading, setMessagesLoading] = useState(false);
    const [replyText, setReplyText] = useState("");
    const [postLoading, setPostLoading] = useState(false);

    const replyUpload = useR2Upload("merchant");
    const t = useTranslations("RefundRequests");

    const handleUpdateStatus = async (id: string, nextStatus: "PENDING" | "MORE_INFO_NEEDED" | "UNDER_REVIEW" | "APPROVED" | "REJECTED" | "CLOSED") => {
        setActionLoading(nextStatus);
        try {
            const updated = await apiFetch(`/refund-requests/${id}/status`, {
                method: "PATCH",
                body: { status: nextStatus }
            }) as RefundRequest;

            setRequests(prev => prev.map(r => r.id === id ? { ...r, status: nextStatus } : r));

            if (selectedRequest?.id === id) {
                setSelectedRequest(prev => prev ? { ...prev, status: nextStatus } : null);
            }

            toast.success(t("actions.updateSuccess", { status: nextStatus.toLowerCase().replace(/_/g, ' ') }));
        } catch (err: any) {
            console.error(err);
            toast.error(err.message || t("actions.updateFailed"));
        } finally {
            setActionLoading(null);
        }
    };

    const handleOpenRequest = async (req: RefundRequest) => {
        setSelectedRequest(req);
        setIsDetailsOpen(true);
        setMessagesLoading(true);
        try {
            const msgs = await apiFetch(`/refund-requests/${req.id}/messages`) as any[];
            setMessages(msgs);
        } catch (err: any) {
            console.error(err);
            toast.error("Failed to load resolution thread.");
        } finally {
            setMessagesLoading(false);
        }
    };


    const handleSendMerchantMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!replyText.trim() && replyUpload.uploadedUrls().length === 0) return;
        if (replyUpload.isUploading) {
            toast.error(t("actions.uploadWait"));
            return;
        }

        setPostLoading(true);
        try {
            const newMsg = await apiFetch(`/refund-requests/${selectedRequest!.id}/messages`, {
                method: "POST",
                body: {
                    message: replyText,
                    evidenceUrls: replyUpload.uploadedUrls(),
                }
            }) as any;

            setMessages(prev => [...prev, newMsg]);
            setReplyText("");
            replyUpload.reset();
            toast.success(t("actions.sendSuccess"));
        } catch (err: any) {
            console.error(err);
            toast.error(err.message || t("actions.sendFailed"));
        } finally {
            setPostLoading(false);
        }
    };


    // Filters & Search
    const filteredRequests = useMemo(() => {
        return requests.filter(req => {
            const matchesStatus = statusFilter === "all" || req.status.toUpperCase() === statusFilter.toUpperCase();

            const searchLower = search.toLowerCase();
            const matchesSearch =
                req.id.toLowerCase().includes(searchLower) ||
                req.paymentId.toLowerCase().includes(searchLower) ||
                (req.payment?.whopId && req.payment.whopId.toLowerCase().includes(searchLower)) ||
                (req.payment?.customerEmail && req.payment.customerEmail.toLowerCase().includes(searchLower)) ||
                (req.payment?.customerName && req.payment.customerName.toLowerCase().includes(searchLower)) ||
                req.reason.toLowerCase().includes(searchLower);

            return matchesStatus && matchesSearch;
        });
    }, [requests, statusFilter, search]);

    const tableState = useDataTable({
        initialColumns: [
            { id: "id", className: "hidden lg:table-cell" },
            { id: "paymentId", className: "hidden md:table-cell" },
            { id: "customer" },
            { id: "amount" },
            { id: "reason", className: "hidden md:table-cell" },
            { id: "status" },
            { id: "createdAt", className: "hidden sm:table-cell" }
        ],
        initialSort: { key: "createdAt", direction: "desc" }
    });

    const columns: ColumnDef<RefundRequest>[] = useMemo(() => [
        {
            id: "id",
            label: t("table.requestId"),
            align: "left",
            className: "hidden lg:table-cell",
            renderCell: (req) => (
                <div className="flex items-center gap-1.5 text-zinc-900 dark:text-zinc-200 group/copy">
                    <span className="font-mono text-xs break-all">{req.id}</span>
                    <CopyButton value={req.id} />
                </div>
            )
        },
        {
            id: "paymentId",
            label: t("table.paymentId"),
            align: "left",
            className: "hidden md:table-cell",
            renderCell: (req) => {
                const pid = req.payment?.whopId || req.paymentId;
                return (
                    <div className="flex items-center gap-1.5 text-zinc-400 group/copy">
                        <span
                            onClick={(e) => {
                                e.stopPropagation();
                                router.push(`/transactions/payments/${req.paymentId}`);
                            }}
                            className="cursor-pointer hover:underline hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors font-mono text-xs break-all"
                        >
                            {pid}
                        </span>
                        <CopyButton value={pid} />
                    </div>
                );
            }
        },
        {
            id: "customer",
            label: t("table.customer"),
            align: "left",
            renderCell: (req) => (
                <div className="flex flex-col gap-0.5 break-all">
                    <span className="text-zinc-900 dark:text-zinc-200 font-medium text-sm">
                        {req.payment?.customerName || "N/A"}
                    </span>
                    <span className="text-zinc-400 text-xs">
                        {req.payment?.customerEmail || "N/A"}
                    </span>
                </div>
            )
        },
        {
            id: "amount",
            label: t("table.amount"),
            align: "left",
            renderCell: (req) => (
                <span className="text-zinc-950 dark:text-zinc-200 font-medium font-mono text-sm">
                    {Number(req.payment?.amount || 0).toLocaleString("en-US", {
                        style: "currency",
                        currency: req.payment?.currency || "USD"
                    })}
                </span>
            )
        },
        {
            id: "reason",
            label: t("table.reason"),
            align: "left",
            className: "hidden md:table-cell",
            renderCell: (req) => (
                <span className="text-zinc-650 dark:text-zinc-400 text-sm break-words block">
                    {req.reason}
                </span>
            )
        },
        {
            id: "status",
            label: t("table.status"),
            align: "center",
            renderCell: (req) => {
                let badgeStatus = "pending";
                if (req.status === "APPROVED") badgeStatus = "succeeded";
                else if (req.status === "REJECTED") badgeStatus = "failed";
                else if (req.status === "MORE_INFO_NEEDED") badgeStatus = "requires_customer_action";
                else if (req.status === "UNDER_REVIEW") badgeStatus = "under_review";
                else if (req.status === "CLOSED") badgeStatus = "closed";
                return <StatusBadge status={badgeStatus} t={(k: string) => k.replace("status.", "")} />;
            }
        },
        {
            id: "createdAt",
            label: t("table.submittedDate"),
            align: "right",
            className: "hidden sm:table-cell",
            renderCell: (req) => <DetailedDate date={req.createdAt} />
        }
    ], [router]);

    return (
        <div className="space-y-8 pb-20 pt-4">
            <div className="flex flex-col gap-1">
                <h1 className="text-xl text-black dark:text-zinc-200 tracking-tight font-semibold">{t("title")}</h1>
                <p className="text-zinc-600 dark:text-zinc-400 tracking-tight text-sm">
                    {t("subtitle")}
                </p>
            </div>

            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="w-full sm:w-72">
                    <SearchInput
                        placeholder={t("searchPlaceholder")}
                        value={search}
                        onChange={setSearch}
                    />
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                    <FilterDropdown
                        isOpen={isFilterOpen}
                        onToggle={() => setIsFilterOpen(!isFilterOpen)}
                        onClose={() => setIsFilterOpen(false)}
                        label="Status"
                        hasActiveFilters={statusFilter !== "all"}
                        width="w-64"
                    >
                        <div className="space-y-4">
                            <h4 className="font-semibold text-zinc-900 dark:text-zinc-50">{t("filter.title")}</h4>
                            <div className="space-y-3">
                                {[
                                    { id: "all", label: t("filter.all") },
                                    { id: "PENDING", label: t("filter.pending") },
                                    { id: "MORE_INFO_NEEDED", label: t("filter.moreInfoNeeded") },
                                    { id: "UNDER_REVIEW", label: t("filter.underReview") },
                                    { id: "APPROVED", label: t("filter.approved") },
                                    { id: "REJECTED", label: t("filter.rejected") },
                                    { id: "CLOSED", label: t("filter.closed") }
                                ].map((s) => (
                                    <label key={s.id} className="flex items-center gap-3 cursor-pointer group py-1">
                                        <input
                                            type="radio"
                                            name="statusFilter"
                                            checked={internalStatusFilter === s.id}
                                            onChange={() => setInternalStatusFilter(s.id)}
                                            className="hidden"
                                        />
                                        <div className={`w-4 h-4 rounded-full border ${internalStatusFilter === s.id ? "border-zinc-900 dark:border-zinc-200" : "border-zinc-300 dark:border-zinc-700"} flex items-center justify-center transition-all bg-white dark:bg-zinc-900`}>
                                            {internalStatusFilter === s.id && <div className="w-2 h-2 rounded-full bg-zinc-900 dark:bg-zinc-200" />}
                                        </div>
                                        <span className="text-sm text-zinc-650 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-200 transition-colors">
                                            {s.label}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </div>
                        <div className="pt-4 mt-4 border-t border-zinc-100 dark:border-zinc-800 flex gap-2">
                            <button
                                onClick={() => { setInternalStatusFilter("all"); setStatusFilter("all"); setIsFilterOpen(false); }}
                                className="flex-1 py-2 text-sm text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 rounded-lg transition-all"
                            >
                                {t("filter.clear")}
                            </button>
                            <button
                                onClick={() => { setStatusFilter(internalStatusFilter); setIsFilterOpen(false); }}
                                className="flex-1 py-2 text-sm bg-zinc-900 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-900 rounded-lg transition-all font-semibold"
                            >
                                {t("filter.apply")}
                            </button>
                        </div>
                    </FilterDropdown>
                </div>
            </div>

            {/* Table */}
            <DataTable
                data={filteredRequests}
                columns={columns}
                tableState={tableState}
                loading={false}
                emptyText="No refund requests found"
                getKey={(req) => req.id}
                bt={(key) => key}
                onRowClick={handleOpenRequest}
            />

            {/* Side Detail Panel */}
            <AnimatePresence>
                {isDetailsOpen && selectedRequest && (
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
                            className="relative w-full sm:w-auto min-w-0 sm:min-w-[640px] max-w-full sm:max-w-[50vw] bg-white dark:bg-[#0d0d0d] h-full rounded-l-2xl shadow-2xl overflow-hidden border-l border-zinc-200 dark:border-zinc-800 flex flex-col z-10"
                        >
                            <div className="p-5 border-b border-zinc-150 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/50 dark:bg-zinc-200/[0.02]">
                                <div>
                                    <h3 className="text-base text-zinc-900 dark:text-zinc-200 tracking-tight font-semibold">{t("details.title")}</h3>
                                    <div className="flex items-center gap-2 mt-0.5 group/copy">
                                        <span className="text-zinc-400 font-mono text-xs">{selectedRequest.id}</span>
                                        <CopyButton value={selectedRequest.id} />
                                    </div>
                                </div>
                                <button
                                    onClick={() => setIsDetailsOpen(false)}
                                    className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-all group cursor-pointer"
                                >
                                    <X className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-200" />
                                </button>
                            </div>

                            {/* 2-Column Grid Layout */}
                            <div className="flex-1 flex flex-col md:flex-row overflow-hidden min-h-[480px]">
                                {/* Left column: Case Summary & Customer Details */}
                                <div className="w-full md:w-auto md:min-w-[280px] md:max-w-sm border-b md:border-b-0 md:border-r border-zinc-150 dark:border-zinc-850 p-5 space-y-6 overflow-y-auto bg-zinc-55/30 dark:bg-zinc-900/10 shrink-0 text-sm">
                                    {/* Amount and Status Card */}
                                    <div className="flex flex-col items-center text-center space-y-3 py-5 px-4 rounded-xl border border-zinc-200/60 dark:border-zinc-800 bg-white dark:bg-zinc-950/40">
                                        <div className="flex items-center justify-center">
                                            {selectedRequest.status === "PENDING" && <span className="px-2.5 py-1 bg-amber-500/10 text-amber-600 rounded-md text-xs font-semibold">{t("status.PENDING")}</span>}
                                            {selectedRequest.status === "MORE_INFO_NEEDED" && <span className="px-2.5 py-1 bg-red-500/10 text-red-600 rounded-md text-xs font-semibold animate-pulse">{t("status.MORE_INFO_NEEDED")}</span>}
                                            {selectedRequest.status === "UNDER_REVIEW" && <span className="px-2.5 py-1 bg-blue-500/10 text-blue-600 rounded-md text-xs font-semibold">{t("status.UNDER_REVIEW")}</span>}
                                            {selectedRequest.status === "APPROVED" && <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-600 rounded-md text-xs font-semibold">{t("status.APPROVED")}</span>}
                                            {selectedRequest.status === "REJECTED" && <span className="px-2.5 py-1 bg-zinc-500/10 text-zinc-650 dark:text-zinc-400 rounded-md text-xs font-semibold">{t("status.REJECTED")}</span>}
                                            {selectedRequest.status === "CLOSED" && <span className="px-2.5 py-1 bg-gray-500/10 text-gray-600 rounded-md text-xs font-semibold">{t("status.CLOSED")}</span>}
                                        </div>
                                        <div className="space-y-0.5">
                                            <h2 className="text-2xl font-mono font-bold text-zinc-900 dark:text-zinc-200">
                                                {Number(selectedRequest.payment?.amount || 0).toLocaleString("en-US", {
                                                    style: "currency",
                                                    currency: selectedRequest.payment?.currency || "USD"
                                                })}
                                            </h2>
                                            <p className="text-xs text-zinc-400 font-medium">{t("details.claimedAmount")}</p>
                                        </div>
                                    </div>

                                    {/* Customer Context */}
                                    <div className="space-y-2">
                                        <h4 className="text-xs font-semibold text-zinc-500 dark:text-zinc-500 flex items-center gap-2">
                                            <User className="w-3.5 h-3.5" />
                                            {t("details.customerContext")}
                                        </h4>
                                        <div className="p-4 rounded-xl border border-zinc-150 dark:border-zinc-800 bg-white dark:bg-zinc-950/20 space-y-3 text-xs">
                                            <div className="flex justify-between items-baseline gap-4">
                                                <span className="text-zinc-400">{t("details.name")}</span>
                                                <span className="text-zinc-900 dark:text-zinc-200 font-medium break-all text-right">{selectedRequest.payment?.customerName || "N/A"}</span>
                                            </div>
                                            <div className="flex justify-between items-baseline gap-4 border-t border-zinc-100 dark:border-zinc-900 pt-2.5">
                                                <span className="text-zinc-400">Email</span>
                                                <span className="text-zinc-900 dark:text-zinc-200 font-medium break-all text-right">{selectedRequest.payment?.customerEmail || "N/A"}</span>
                                            </div>
                                            <div className="flex justify-between items-baseline gap-4 border-t border-zinc-100 dark:border-zinc-900 pt-2.5">
                                                <span className="text-zinc-400">{t("details.paymentId")}</span>
                                                <span
                                                    onClick={() => {
                                                        router.push(`/transactions/payments/${selectedRequest.paymentId}`);
                                                    }}
                                                    className="text-zinc-900 dark:text-zinc-200 font-mono hover:underline cursor-pointer flex items-center gap-1 font-medium break-all text-right"
                                                >
                                                    {selectedRequest.payment?.whopId || selectedRequest.paymentId}
                                                    <ExternalLink className="w-3 h-3 text-zinc-400 shrink-0" />
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Claim Narrative */}
                                    <div className="space-y-2">
                                        <h4 className="text-xs font-semibold text-zinc-500 dark:text-zinc-500 flex items-center gap-2">
                                            <Clock className="w-3.5 h-3.5" />
                                            {t("details.claimDetails")}
                                        </h4>
                                        <div className="p-4 rounded-xl border border-zinc-150 dark:border-zinc-800 bg-white dark:bg-zinc-950/20 space-y-3 text-xs">
                                            <div>
                                                <p className="text-[11px] text-zinc-400 mb-0.5 font-medium">{t("details.reasonCategory")}</p>
                                                <p className="font-semibold text-zinc-900 dark:text-zinc-200">{selectedRequest.reason}</p>
                                            </div>
                                            <div className="border-t border-zinc-100 dark:border-zinc-900 pt-2.5">
                                                <p className="text-[11px] text-zinc-400 mb-1 font-medium">{t("details.fullStory")}</p>
                                                <p className="text-zinc-650 dark:text-zinc-400 italic leading-relaxed bg-zinc-55 dark:bg-zinc-900/30 p-2.5 rounded-lg border border-zinc-100 dark:border-zinc-800/80">
                                                    "{selectedRequest.description}"
                                                </p>
                                            </div>
                                            <div className="border-t border-zinc-100 dark:border-zinc-900 pt-2.5">
                                                <p className="text-[11px] text-zinc-400 mb-0.5 font-medium">{t("details.claimDate")}</p>
                                                <p className="text-zinc-900 dark:text-zinc-200 font-medium">
                                                    {new Date(selectedRequest.createdAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Evidence */}
                                    <div className="space-y-2">
                                        <h4 className="text-xs font-semibold text-zinc-500 dark:text-zinc-500 flex items-center gap-2">
                                            <AlertCircle className="w-3.5 h-3.5" />
                                            {t("details.uploadedEvidence")}
                                        </h4>
                                        {selectedRequest.evidenceUrls && selectedRequest.evidenceUrls.length > 0 ? (
                                            <div className="grid gap-1.5">
                                                {selectedRequest.evidenceUrls.map((url, index) => {
                                                    const filename = decodeURIComponent(url.split("/").pop() || `evidence-${index + 1}`);
                                                    return (
                                                        <a
                                                            key={index}
                                                            href={url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="flex items-center justify-between p-2.5 bg-white dark:bg-zinc-950/20 border border-zinc-150 dark:border-zinc-800 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-900/30 transition-all group"
                                                        >
                                                            <span className="text-xs text-zinc-705 dark:text-zinc-400 font-medium break-all">{filename}</span>
                                                            <ExternalLink className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-200 transition-colors shrink-0" />
                                                        </a>
                                                    );
                                                })}
                                            </div>
                                        ) : (
                                            <p className="text-xs text-zinc-500 italic px-1">{t("details.noEvidence")}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Right column: Discussion Thread & Reply Section */}
                                <div className="flex-1 flex flex-col p-5 overflow-hidden">
                                    <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-500 block mb-3">
                                        {t("details.thread")}
                                    </span>

                                    <div className="flex-1 overflow-y-auto pr-1 space-y-3.5 min-h-[220px]">
                                        {messagesLoading ? (
                                            <div className="flex justify-center items-center py-12">
                                                <Loader2 className="w-6 h-6 animate-spin text-zinc-400" />
                                            </div>
                                        ) : messages.length === 0 ? (
                                            <div className="flex flex-col items-center justify-center py-12 border border-dashed border-zinc-200 dark:border-zinc-850 rounded-xl px-4 text-center">
                                                <p className="text-xs text-zinc-405 italic">
                                                    {t("details.noMessages")}
                                                </p>
                                            </div>
                                        ) : (
                                            messages.map((msg: any) => {
                                                const isMerchant = msg.sender === "MERCHANT";
                                                return (
                                                    <div
                                                        key={msg.id}
                                                        className={`flex flex-col max-w-[85%] rounded-2xl px-4 py-3 text-xs shadow-sm ${isMerchant
                                                            ? "bg-zinc-950 dark:bg-zinc-100 text-white dark:text-zinc-900 ml-auto rounded-tr-none"
                                                            : "bg-zinc-100 dark:bg-zinc-900 text-zinc-850 dark:text-zinc-200 mr-auto rounded-tl-none border border-zinc-200/50 dark:border-zinc-800"
                                                            }`}
                                                    >
                                                        <div className="flex justify-between items-baseline gap-6 mb-1 text-[10px] opacity-70">
                                                            <span className="font-semibold">{isMerchant ? t("details.you") : t("details.customer")}</span>
                                                            <span>{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                        </div>
                                                        <p className="whitespace-pre-wrap leading-relaxed">{msg.message}</p>

                                                        {msg.evidenceUrls && msg.evidenceUrls.length > 0 && (
                                                            <div className={`mt-2 pt-2 border-t flex flex-col gap-1.5 ${isMerchant ? "border-white/10" : "border-zinc-200 dark:border-zinc-800"}`}>
                                                                {msg.evidenceUrls.map((url: string, index: number) => {
                                                                    const filename = decodeURIComponent(url.split('/').pop() || `File-${index + 1}`);
                                                                    return (
                                                                        <a
                                                                            key={index}
                                                                            href={url}
                                                                            target="_blank"
                                                                            rel="noopener noreferrer"
                                                                            className={`flex items-center gap-1.5 text-[11px] hover:underline hover:opacity-90 font-medium ${isMerchant ? "text-indigo-200 dark:text-indigo-650" : "text-indigo-650 dark:text-indigo-400"}`}
                                                                        >
                                                                            <FileText className="w-3 h-3 shrink-0" />
                                                                            {filename}
                                                                        </a>
                                                                    );
                                                                })}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })
                                        )}
                                    </div>

                                    {/* Reply box & Action tools */}
                                    {selectedRequest.status !== "APPROVED" && selectedRequest.status !== "REJECTED" && selectedRequest.status !== "CLOSED" && (
                                        <form onSubmit={handleSendMerchantMessage} className="mt-4 pt-4 border-t border-zinc-150 dark:border-zinc-800 space-y-4">
                                            <div className="space-y-2">
                                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                                                    <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-500">
                                                        {t("details.replyLabel")}
                                                    </label>
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="text-[10px] text-zinc-400 font-medium font-sans">{t("details.templates")}</span>
                                                        <button
                                                            type="button"
                                                            onClick={() => setReplyText(t("details.deliveryProofText"))}
                                                            className="px-2 py-0.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-[10px] text-zinc-600 dark:text-zinc-300 rounded transition cursor-pointer font-sans"
                                                        >
                                                            {t("details.deliveryProof")}
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => setReplyText(t("details.requestDetailText"))}
                                                            className="px-2 py-0.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-[10px] text-zinc-600 dark:text-zinc-300 rounded transition cursor-pointer font-sans"
                                                        >
                                                            {t("details.requestDetail")}
                                                        </button>
                                                    </div>
                                                </div>
                                                <div className="relative">
                                                    <textarea
                                                        rows={2}
                                                        placeholder={t("details.replyPlaceholder")}
                                                        value={replyText}
                                                        onChange={(e) => setReplyText(e.target.value)}
                                                        className="w-full px-4 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-250 dark:border-zinc-850 rounded-xl text-xs text-zinc-900 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:focus:ring-zinc-200 focus:border-transparent transition-all"
                                                    />
                                                </div>
                                            </div>

                                            {/* Upload file */}
                                            <EvidenceUploadZone
                                                label={t("details.uploadEvidence")}
                                                files={replyUpload.files}
                                                onFileChange={replyUpload.handleFileChange}
                                                onRemove={replyUpload.removeFile}
                                                compact
                                            />

                                            <div className="flex gap-3 justify-end pt-1">
                                                <button
                                                    type="submit"
                                                    disabled={postLoading || replyUpload.isUploading || (!replyText.trim() && replyUpload.uploadedUrls().length === 0)}
                                                    className="px-5 py-2 bg-zinc-950 dark:bg-zinc-200 text-white dark:text-black rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                                                >
                                                    <span className="flex items-center justify-center shrink-0 w-3.5 h-3.5">
                                                        {postLoading ? (
                                                            <Loader2 key="merchant-reply-loader" className="w-3.5 h-3.5 animate-spin" />
                                                        ) : (
                                                            <Send key="merchant-reply-send" className="w-3.5 h-3.5" />
                                                        )}
                                                    </span>
                                                    {t("details.sendResponse")}
                                                </button>
                                            </div>
                                        </form>
                                    )}
                                </div>
                            </div>

                            {/* Action Footer */}
                            {selectedRequest.status !== "APPROVED" && selectedRequest.status !== "REJECTED" && selectedRequest.status !== "CLOSED" && (
                                <div className="p-4 border-t border-zinc-150 dark:border-zinc-800 space-y-3 bg-zinc-50/50 dark:bg-zinc-200/[0.01]">
                                    {/* Primary Decision buttons */}
                                    <div className="flex gap-3">
                                        <button
                                            disabled={actionLoading !== null}
                                            onClick={() => handleUpdateStatus(selectedRequest.id, "REJECTED")}
                                            className="flex-1 py-2.5 border border-red-200 dark:border-red-900/30 text-red-650 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                                        >
                                            <span className="flex items-center justify-center shrink-0 w-3.5 h-3.5">
                                                {actionLoading === "REJECTED" ? (
                                                    <Loader2 key="reject-loader" className="w-3.5 h-3.5 animate-spin" />
                                                ) : (
                                                    <Ban key="reject-ban" className="w-3.5 h-3.5" />
                                                )}
                                            </span>
                                            {t("actions.rejectClaim")}
                                        </button>
                                        <button
                                            disabled={actionLoading !== null}
                                            onClick={() => handleUpdateStatus(selectedRequest.id, "APPROVED")}
                                            className="flex-1 py-2.5 bg-zinc-950 dark:bg-zinc-200 text-white dark:text-black hover:opacity-90 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                                        >
                                            <span className="flex items-center justify-center shrink-0 w-3.5 h-3.5">
                                                {actionLoading === "APPROVED" ? (
                                                    <Loader2 key="approve-loader" className="w-3.5 h-3.5 animate-spin" />
                                                ) : (
                                                    <Check key="approve-check" className="w-3.5 h-3.5" />
                                                )}
                                            </span>
                                            {t("actions.approveRefund")}
                                        </button>
                                    </div>

                                    {/* Intermediate status management tags */}
                                    <div className="flex gap-2">
                                        <button
                                            disabled={actionLoading !== null}
                                            onClick={() => handleUpdateStatus(selectedRequest.id, "MORE_INFO_NEEDED")}
                                            className={`flex-1 py-2 border text-[10px] font-bold rounded-lg transition cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50 ${selectedRequest.status === "MORE_INFO_NEEDED"
                                                ? "bg-amber-500/10 border-amber-500/30 text-amber-600 cursor-default"
                                                : "border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900"
                                                }`}
                                        >
                                            <span className="flex items-center justify-center shrink-0 w-3 h-3">
                                                {actionLoading === "MORE_INFO_NEEDED" ? (
                                                    <Loader2 key="more-info-loader" className="w-3 h-3 animate-spin" />
                                                ) : null}
                                            </span>
                                            {t("actions.requestInfo")}
                                        </button>

                                        <button
                                            disabled={actionLoading !== null}
                                            onClick={() => handleUpdateStatus(selectedRequest.id, "UNDER_REVIEW")}
                                            className={`flex-1 py-2 border text-[10px] font-bold rounded-lg transition cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50 ${selectedRequest.status === "UNDER_REVIEW"
                                                ? "bg-blue-500/10 border-blue-500/30 text-blue-600 cursor-default"
                                                : "border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900"
                                                }`}
                                        >
                                            <span className="flex items-center justify-center shrink-0 w-3 h-3">
                                                {actionLoading === "UNDER_REVIEW" ? (
                                                    <Loader2 key="under-review-loader" className="w-3 h-3 animate-spin" />
                                                ) : null}
                                            </span>
                                            {t("actions.underReview")}
                                        </button>

                                        <button
                                            disabled={actionLoading !== null}
                                            onClick={() => handleUpdateStatus(selectedRequest.id, "CLOSED")}
                                            className="flex-1 py-2 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-[10px] font-bold rounded-lg transition cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
                                        >
                                            <span className="flex items-center justify-center shrink-0 w-3 h-3">
                                                {actionLoading === "CLOSED" ? (
                                                    <Loader2 key="close-loader" className="w-3 h-3 animate-spin" />
                                                ) : null}
                                            </span>
                                            {t("actions.closeCase")}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}

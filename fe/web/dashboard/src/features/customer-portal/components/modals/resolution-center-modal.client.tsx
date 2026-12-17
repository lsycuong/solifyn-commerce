"use client";

import { useState, useEffect, useRef } from "react";
import { LifeBuoy, X, Loader2, Send, FileText } from "lucide-react";
import { EvidenceUploadZone } from "@/components/ui/EvidenceUploadZone";
import { useR2Upload } from "@/hooks/use-r2-upload";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

interface ResolutionCenterModalProps {
    activeCase: any;
    activeCasePayment: any;
    token: string;
    isSandbox: boolean;
    onClose: () => void;
    onCaseUpdate?: (updatedCase: any) => void;
}

export function ResolutionCenterModal({
    activeCase: initialCase,
    activeCasePayment,
    token,
    isSandbox,
    onClose,
    onCaseUpdate,
}: ResolutionCenterModalProps) {
    const t = useTranslations("SharedPortal");
    const portalBaseUrl = isSandbox
        ? (process.env.NEXT_PUBLIC_API_URL_TEST || 'http://localhost:8001')
        : (process.env.NEXT_PUBLIC_API_URL_LIVE || 'http://localhost:8000');

    const [caseData, setCaseData] = useState(initialCase);
    const [messages, setMessages] = useState<any[]>([]);
    const [messagesLoading, setMessagesLoading] = useState(true);
    const [replyText, setReplyText] = useState("");
    const [sendLoading, setSendLoading] = useState(false);
    const [withdrawLoading, setWithdrawLoading] = useState(false);
    const [showWithdrawConfirm, setShowWithdrawConfirm] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const upload = useR2Upload("portal", token);

    useEffect(() => {
        setMessagesLoading(true);
        apiFetch(`/customers/customer-portal/refund-requests/${initialCase.id}/get-messages`, {
            method: "POST",
            isPublic: true,
            baseUrl: portalBaseUrl,
            body: { token },
        })
            .then((msgs: any) => setMessages(msgs))
            .catch((err: any) => {
                console.error(err);
                toast.error(t("resolution.loadError"));
            })
            .finally(() => setMessagesLoading(false));
    }, [initialCase.id, token]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const getStatusLabel = (status: string) => {
        switch (status) {
            case "PENDING": return t("resolution.pendingReview");
            case "MORE_INFO_NEEDED": return t("resolution.moreInfoNeeded");
            case "UNDER_REVIEW": return t("resolution.underReview");
            case "APPROVED": return t("resolution.refundApproved");
            case "REJECTED": return t("resolution.refundDenied");
            case "CLOSED": return t("resolution.caseClosed");
            default: return status;
        }
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!replyText.trim() && upload.uploadedUrls().length === 0) return;
        if (upload.isUploading) {
            toast.error(t("resolution.uploadWait"));
            return;
        }

        setSendLoading(true);
        try {
            const newMsg = await apiFetch(
                `/customers/customer-portal/refund-requests/${caseData.id}/messages`,
                {
                    method: "POST",
                    isPublic: true,
                    baseUrl: portalBaseUrl,
                    body: {
                        token,
                        message: replyText,
                        evidenceUrls: upload.uploadedUrls(),
                    },
                }
            ) as any;

            setMessages(prev => [...prev, newMsg]);
            setReplyText("");
            upload.reset();
            const updated = { ...caseData, status: "UNDER_REVIEW" };
            setCaseData(updated);
            onCaseUpdate?.(updated);
            toast.success(t("resolution.sendSuccess"));
        } catch (err: any) {
            console.error(err);
            toast.error(err.message || t("resolution.sendError"));
        } finally {
            setSendLoading(false);
        }
    };

    const handleWithdraw = () => {
        setShowWithdrawConfirm(true);
    };

    const performWithdraw = async () => {
        setWithdrawLoading(true);
        try {
            await apiFetch(`/customers/customer-portal/refund-requests/${caseData.id}/cancel`, {
                method: "POST",
                isPublic: true,
                baseUrl: portalBaseUrl,
                body: { token },
            });
            const updated = { ...caseData, status: "CLOSED" };
            setCaseData(updated);
            onCaseUpdate?.(updated);
            toast.success(t("resolution.withdrawSuccess"));
            if (typeof window !== "undefined") window.location.reload();
        } catch (err: any) {
            console.error(err);
            toast.error(err.message || t("resolution.withdrawError"));
        } finally {
            setWithdrawLoading(false);
        }
    };

    const isClosed = ["APPROVED", "REJECTED", "CLOSED"].includes(caseData.status);

    const statusBadge = (status: string) => {
        const map: Record<string, string> = {
            PENDING: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
            MORE_INFO_NEEDED: "bg-red-500/10 text-red-600 dark:text-red-400 animate-pulse",
            UNDER_REVIEW: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
            APPROVED: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
            REJECTED: "bg-zinc-500/10 text-zinc-600 dark:text-zinc-400",
            CLOSED: "bg-gray-500/10 text-gray-600 dark:text-gray-400",
        };
        return (
            <span className={`px-2.5 py-1 rounded-md text-xs font-semibold ${map[status] ?? ""}`}>
                {getStatusLabel(status)}
            </span>
        );
    };

    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/70 backdrop-blur-sm"
                onClick={onClose}
            />

            <div className="relative w-full max-w-3xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl z-10 flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-zinc-150 dark:border-zinc-800 px-5 py-3 bg-zinc-50/50 dark:bg-zinc-900/30 rounded-t-2xl shrink-0">
                    <div>
                        <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                            <LifeBuoy className="w-4 h-4 text-indigo-500" />
                            {t("resolution.title")}
                        </h3>
                        <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5 break-all">
                            {t("resolution.caseId", { id: caseData.id })}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition cursor-pointer"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* 2-column body */}
                <div className="flex-1 flex flex-col md:flex-row overflow-hidden min-h-0">
                    {/* ── Left sidebar: case summary ── */}
                    <div className="w-full md:w-64 shrink-0 border-b md:border-b-0 md:border-r border-zinc-150 dark:border-zinc-800 p-5 space-y-5 overflow-y-auto max-h-[250px] md:max-h-none bg-zinc-50/30 dark:bg-zinc-900/10 text-sm">
                        {/* Status */}
                        <div className="space-y-1.5">
                            <span className="text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 block uppercase tracking-wider">
                                {t("resolution.currentStatus")}
                            </span>
                            {statusBadge(caseData.status)}
                        </div>

                        {/* Reason */}
                        <div className="border-t border-zinc-150 dark:border-zinc-800 pt-4 space-y-1">
                            <span className="text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 block uppercase tracking-wider">
                                {t("resolution.reasonCategory")}
                            </span>
                            <p className="font-semibold text-zinc-800 dark:text-zinc-200 leading-snug break-words">
                                {caseData.reason}
                            </p>
                        </div>

                        {/* Description */}
                        <div className="border-t border-zinc-150 dark:border-zinc-800 pt-4 space-y-1.5">
                            <span className="text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 block uppercase tracking-wider">
                                {t("resolution.storyExplanation")}
                            </span>
                            <p className="text-zinc-650 dark:text-zinc-500 italic leading-relaxed text-xs bg-white dark:bg-zinc-900 p-3 rounded-lg border border-zinc-100 dark:border-zinc-800 break-words">
                                &ldquo;{caseData.description}&rdquo;
                            </p>
                        </div>

                        {/* Original evidence */}
                        {caseData.evidenceUrls?.length > 0 && (
                            <div className="border-t border-zinc-150 dark:border-zinc-800 pt-4 space-y-2">
                                <span className="text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 block uppercase tracking-wider">
                                    {t("resolution.originalEvidence")}
                                </span>
                                <div className="flex flex-col gap-1.5">
                                    {caseData.evidenceUrls.map((url: string, index: number) => (
                                        <a
                                            key={index}
                                            href={url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-zinc-900 rounded-lg text-xs hover:underline border border-zinc-200/60 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/70 transition-all text-zinc-700 dark:text-zinc-300"
                                        >
                                            <FileText className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                                            {t("resolution.evidenceNum", { index: index + 1 })}
                                        </a>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* ── Right: chat thread + reply ── */}
                    <div className="flex-1 flex flex-col p-5 overflow-hidden min-h-0">
                        <span className="text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 block mb-3 uppercase tracking-wider">
                            {t("resolution.conversationHistory")}
                        </span>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto pr-1 space-y-3.5 min-h-0">
                            {messagesLoading ? (
                                <div className="flex justify-center items-center py-12">
                                    <Loader2 className="w-6 h-6 animate-spin text-zinc-400" />
                                </div>
                            ) : messages.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-12 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl px-4 text-center">
                                    <p className="text-xs text-zinc-400 italic">
                                        {t("resolution.noMessages")}
                                    </p>
                                </div>
                            ) : (
                                messages.map((msg: any) => {
                                    const isMe = msg.sender === "CUSTOMER";
                                    return (
                                        <div
                                            key={msg.id}
                                            className={`flex flex-col max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-sm ${isMe
                                                ? "bg-zinc-950 dark:bg-zinc-100 text-white dark:text-zinc-900 ml-auto rounded-tr-none"
                                                : "bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 mr-auto rounded-tl-none border border-zinc-200/50 dark:border-zinc-800"
                                                }`}
                                        >
                                            <div className="flex justify-between items-baseline gap-6 mb-1 text-[10px] opacity-70">
                                                <span className="font-bold">
                                                    {isMe ? t("resolution.you") : t("resolution.merchant")}
                                                </span>
                                                <span>
                                                    {new Date(msg.createdAt).toLocaleTimeString([], {
                                                        hour: "2-digit",
                                                        minute: "2-digit",
                                                    })}
                                                </span>
                                            </div>
                                            <p className="whitespace-pre-wrap leading-relaxed break-words">{msg.message}</p>

                                            {msg.evidenceUrls?.length > 0 && (
                                                <div className={`mt-2 pt-2 border-t flex flex-col gap-1.5 ${isMe ? "border-white/10" : "border-zinc-200 dark:border-zinc-800"}`}>
                                                    {msg.evidenceUrls.map((url: string, i: number) => {
                                                        const filename = decodeURIComponent(url.split("/").pop() || `File-${i + 1}`);
                                                        return (
                                                            <a
                                                                key={i}
                                                                href={url}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className={`flex items-center gap-1.5 text-xs hover:underline font-medium ${isMe ? "text-indigo-200 dark:text-indigo-600" : "text-indigo-600 dark:text-indigo-400"
                                                                    }`}
                                                            >
                                                                <FileText className="w-3 h-3 shrink-0" />
                                                                <span className="break-all">{filename}</span>
                                                            </a>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Reply form */}
                        {!isClosed && (
                            <form
                                onSubmit={handleSend}
                                className="mt-4 pt-4 border-t border-zinc-150 dark:border-zinc-800 space-y-3 shrink-0"
                            >
                                <div>
                                    <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-500 mb-1.5">
                                        {t("resolution.replyLabel")}
                                    </label>
                                    <textarea
                                        rows={2}
                                        placeholder={t("resolution.replyPlaceholder")}
                                        value={replyText}
                                        onChange={(e) => setReplyText(e.target.value)}
                                        className="w-full px-4 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm text-zinc-900 dark:text-zinc-200 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:focus:ring-zinc-400 transition-all resize-none"
                                    />
                                </div>

                                {/* Upload zone */}
                                <EvidenceUploadZone
                                    label={t("resolution.uploadEvidence")}
                                    files={upload.files}
                                    onFileChange={upload.handleFileChange}
                                    onRemove={upload.removeFile}
                                    compact
                                />

                                <div className="flex gap-3 justify-end pt-1">
                                    <button
                                        type="button"
                                        onClick={handleWithdraw}
                                        disabled={withdrawLoading}
                                        className="px-4 py-2 border border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                                    >
                                        {withdrawLoading ? (
                                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                        ) : (
                                            t("resolution.withdrawBtn")
                                        )}
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={
                                            sendLoading ||
                                            upload.isUploading ||
                                            (!replyText.trim() && upload.uploadedUrls().length === 0)
                                        }
                                        className="px-5 py-2 bg-zinc-950 dark:bg-zinc-200 text-white dark:text-black rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                                    >
                                        {sendLoading ? (
                                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                        ) : (
                                            <Send className="w-3.5 h-3.5" />
                                        )}
                                        {t("resolution.sendReply")}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </div>

            <ConfirmModal
                isOpen={showWithdrawConfirm}
                onClose={() => setShowWithdrawConfirm(false)}
                onConfirm={() => {
                    setShowWithdrawConfirm(false);
                    performWithdraw();
                }}
                title={t("resolution.withdrawTitle") || "Withdraw Case"}
                description={t("resolution.confirmWithdrawDesc") || "Are you sure you want to withdraw this case? This action cannot be undone."}
                confirmText={t("resolution.withdrawConfirmText") || "Withdraw"}
                cancelText={t("resolution.cancelText") || "Cancel"}
                isDestructive
                isLoading={withdrawLoading}
            />
        </div>
    );
}

"use client";

import { AlertCircle, Loader2, X } from "lucide-react";
import { EvidenceUploadZone } from "@/components/ui/EvidenceUploadZone";
import { useR2Upload } from "@/hooks/use-r2-upload";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";
import { useState } from "react";
import { useTranslations } from "next-intl";

interface RequestRefundModalProps {
    paymentId: string;
    token: string;
    isSandbox: boolean;
    onClose: () => void;
}

export function RequestRefundModal({ paymentId, token, isSandbox, onClose }: RequestRefundModalProps) {
    const t = useTranslations("SharedPortal");
    const portalBaseUrl = isSandbox
        ? (process.env.NEXT_PUBLIC_API_URL_TEST || 'http://localhost:8001')
        : (process.env.NEXT_PUBLIC_API_URL_LIVE || 'http://localhost:8000');

    const refundReasons = [
        t("resolution.reasons.reason1"),
        t("resolution.reasons.reason2"),
        t("resolution.reasons.reason3"),
        t("resolution.reasons.reason4"),
        t("resolution.reasons.reason5"),
    ];

    const [refundReason, setRefundReason] = useState<string>(refundReasons[0]);
    const [refundDescription, setRefundDescription] = useState<string>("");
    const [submitting, setSubmitting] = useState(false);

    const upload = useR2Upload("portal", token);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (refundDescription.length < 50) {
            toast.error(t("resolution.min50CharsError"));
            return;
        }
        if (upload.isUploading) {
            toast.error("Please wait for files to finish uploading.");
            return;
        }

        setSubmitting(true);
        try {
            await apiFetch("/customers/customer-portal/refund-requests", {
                method: "POST",
                isPublic: true,
                baseUrl: portalBaseUrl,
                body: {
                    token,
                    paymentId,
                    reason: refundReason,
                    description: refundDescription,
                    evidenceUrls: upload.uploadedUrls(),
                },
            });

            toast.success(t("resolution.toastRefundSubmitted"));
            if (typeof window !== "undefined") window.location.reload();
        } catch (err: any) {
            console.error(err);
            toast.error(err.message || t("resolution.toastRefundFailed"));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            />

            <form
                onSubmit={handleSubmit}
                className="relative w-full max-w-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl z-10 flex flex-col max-h-[90vh] overflow-hidden"
            >
                {/* Header */}
                <div className="flex items-center justify-between border-b border-zinc-150 dark:border-zinc-800/80 px-6 py-4 shrink-0">
                    <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                        {t("resolution.requestRefund")}
                    </h3>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition cursor-pointer"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Scrollable body */}
                <div className="overflow-y-auto px-6 py-5 space-y-5 flex-1">
                    {/* Reason selection */}
                    <div className="space-y-3">
                        <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                            {t("resolution.refundReasonPrompt")}
                        </label>
                        <div className="grid gap-2">
                            {refundReasons.map(reason => (
                                <label
                                    key={reason}
                                    className={`flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer transition-all ${
                                        refundReason === reason
                                            ? "bg-zinc-50 dark:bg-zinc-900/70 border-zinc-800 dark:border-zinc-500"
                                            : "bg-transparent border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50/50 dark:hover:bg-zinc-900/20"
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        name="refundReason"
                                        value={reason}
                                        checked={refundReason === reason}
                                        onChange={() => setRefundReason(reason)}
                                        className="accent-zinc-900 dark:accent-zinc-300"
                                    />
                                    <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                                        {reason}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Description */}
                    <div className="space-y-2">
                        <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                            {t("resolution.refundDescriptionPrompt")}
                        </label>
                        <textarea
                            required
                            rows={4}
                            placeholder={t("resolution.refundExplanationPlaceholder")}
                            value={refundDescription}
                            onChange={(e) => setRefundDescription(e.target.value)}
                            className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm text-zinc-900 dark:text-zinc-200 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:focus:ring-zinc-400 transition-all resize-none"
                        />
                        {refundDescription.length < 50 && (
                            <p className="text-xs text-red-500 flex items-center gap-1.5 mt-1 font-medium">
                                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                                {t("resolution.refundMinCharsError", { count: refundDescription.length })}
                            </p>
                        )}
                    </div>

                    {/* Evidence upload */}
                    <EvidenceUploadZone
                        label={t("resolution.uploadEvidencePrompt")}
                        dragLabel={t("resolution.dragDropPrompt")}
                        files={upload.files}
                        onFileChange={upload.handleFileChange}
                        onRemove={upload.removeFile}
                    />
                </div>

                {/* Footer */}
                <div className="flex flex-col sm:flex-row gap-3 px-6 py-4 border-t border-zinc-150 dark:border-zinc-800/80 shrink-0">
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex-1 px-4 py-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 rounded-xl text-sm font-semibold transition cursor-pointer"
                    >
                        {t("table.cancel")}
                    </button>
                    <button
                        type="submit"
                        disabled={submitting || refundDescription.length < 50 || upload.isUploading}
                        className="flex-1 px-4 py-2.5 bg-black hover:bg-zinc-800 dark:bg-zinc-200 dark:hover:bg-zinc-300 text-white dark:text-black disabled:opacity-50 rounded-xl text-sm font-semibold transition cursor-pointer flex items-center justify-center gap-2"
                    >
                        {submitting ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            t("resolution.submitRefundRequest")
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}

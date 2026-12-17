"use client";

import { useState, useMemo, useEffect } from "react";
import {
    Key, Download, FileText, Loader2, CreditCard, X, Layers, MessageSquare, GitBranch
} from "lucide-react";
import { CopyButton } from "@/components/ui/CopyButton";
import { useDataTable, ColumnDef, PaginatedDataTable, DataTableViewOptions } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { DetailedDate } from "@/components/ui/DetailedDate";
import { EntitlementsModal } from "@/features/transactions/components/payments/entitlements-modal.client";
import { RequestRefundModal } from "../modals/request-refund-modal.client";
import { ResolutionCenterModal } from "../modals/resolution-center-modal.client";
import { ISharedPortalPayment } from "../../types";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";
import { SolifynCheckout } from "@solifyn/checkout/react";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { LifeBuoy } from "lucide-react";
import { getCurrencyDivisor } from "@/lib/currencies";

interface Props {
    initialPayments: ISharedPortalPayment[];
    businessId: string;
    token?: string;
    isSandbox: boolean;
}

export function PaymentsTableClient({ initialPayments, businessId, token: propToken, isSandbox }: Props) {
    const params = useParams();
    const token = propToken || (params?.token as string);
    const t = useTranslations("SharedPortal");

    const [updatingId, setUpdatingId] = useState<string | null>(null);
    const [activeSessionId, setActiveSessionId] = useState<string | null>(null);

    // Request refund modal
    const [refundTargetId, setRefundTargetId] = useState<string | null>(null);

    // Resolution center modal
    const [activeCase, setActiveCase] = useState<any | null>(null);
    const [activeCasePayment, setActiveCasePayment] = useState<any | null>(null);

    const [modalConfig, setModalConfig] = useState<{
        isOpen: boolean;
        view: "files" | "license" | null;
        files: any[];
        licenseKey?: string;
    }>({
        isOpen: false,
        view: null,
        files: [],
        licenseKey: undefined,
    });

    const isDarkTheme =
        typeof document !== "undefined" &&
        document.documentElement.classList.contains("dark");

    // baseUrl is authoritative from server-determined isSandbox prop
    const portalBaseUrl = isSandbox
        ? (process.env.NEXT_PUBLIC_API_URL_TEST || 'http://localhost:8001')
        : (process.env.NEXT_PUBLIC_API_URL_LIVE || 'http://localhost:8000');

    // Lock body scroll while embed checkout is open
    useEffect(() => {
        if (activeSessionId) {
            document.body.style.overflow = 'hidden';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [activeSessionId]);

    const handleRetryPayment = async (paymentId: string, currency?: string) => {
        try {
            setUpdatingId(paymentId);
            const res = (await apiFetch("/checkout/setup-configuration", {
                method: "POST",
                isPublic: true,
                baseUrl: portalBaseUrl,
                body: {
                    companyId: businessId,
                    currency: currency || "usd",
                    retryPaymentId: paymentId,
                },
            })) as { id: string; purchase_url: string };

            if (res.id) {
                setActiveSessionId(res.id);
            } else {
                toast.error(t("table.toastUpdateError"));
            }
        } catch (err: any) {
            console.error(err);
            toast.error(err.message || t("table.toastUpdateInitiateError"));
        } finally {
            setUpdatingId(null);
        }
    };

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

    const columns: ColumnDef<ISharedPortalPayment>[] = [
        {
            id: "id",
            label: t("table.transactionId"),
            align: "left",
            renderCell: (p) => {
                const pid = p.whopId || p.payment_id || p.id;
                return (
                    <div className="flex items-center gap-1.5 text-zinc-650 dark:text-zinc-300 group/copy">
                        <span className="group-hover/copy:text-zinc-900 dark:group-hover/copy:text-zinc-200 transition-colors font-mono text-sm tracking-tight">
                            {pid}
                        </span>
                        <CopyButton value={pid} />
                    </div>
                );
            },
        },
        {
            id: "amount",
            label: t("table.amount"),
            align: "left",
            renderCell: (p) => {
                const divisor = getCurrencyDivisor(p.currency || "USD");
                return (
                    <span className="text-zinc-950 dark:text-zinc-200 font-medium">
                        {((p.amount || p.total_amount || 0) / divisor).toLocaleString("en-US", {
                            style: "currency",
                            currency: p.currency || "USD",
                        })}
                    </span>
                );
            },
        },
        {
            id: "subtotal",
            label: t("table.subtotal") || "Subtotal",
            align: "left",
            renderCell: (p) => {
                const divisor = getCurrencyDivisor(p.currency || "USD");
                const subtotalVal = p.subtotal !== undefined ? p.subtotal : (p.amount || p.total_amount || 0);
                return (
                    <span className="text-zinc-600 dark:text-zinc-300 font-medium">
                        {(subtotalVal / divisor).toLocaleString("en-US", {
                            style: "currency",
                            currency: p.currency || "USD",
                        })}
                    </span>
                );
            },
        },
        {
            id: "currency",
            label: t("table.currency") || "Currency",
            align: "center",
            renderCell: (p) => (
                <span className="text-xs font-semibold uppercase text-zinc-500 dark:text-zinc-400">
                    {p.currency || "USD"}
                </span>
            ),
        },
        {
            id: "status",
            label: t("table.status"),
            align: "center",
            renderCell: (p) => (
                <StatusBadge status={p.status} t={(k: string) => k.replace("status.", "")} />
            ),
        },
        {
            id: "created_at",
            label: t("table.date"),
            align: "left",
            renderCell: (p) => <DetailedDate date={p.paidAt || p.created_at} />,
        },
        {
            id: "entitlements",
            label: t("table.entitlements"),
            align: "center",
            hideMenu: true,
            renderCell: (p) => {
                const isFailed =
                    (p.status as string) === "failed" ||
                    (p.status as string) === "past_due" ||
                    p.status === "requires_payment_method" ||
                    p.status === "requires_customer_action";

                if (isFailed) {
                    return (
                        <div className="flex items-center justify-end">
                            <button
                                onClick={() => handleRetryPayment(p.id, p.currency)}
                                disabled={updatingId === p.id}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 dark:bg-zinc-200 text-zinc-100 dark:text-black hover:opacity-90 rounded-lg text-xs transition duration-300 font-medium disabled:opacity-50 shrink-0 cursor-pointer"
                            >
                                {updatingId === p.id ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                    <CreditCard className="w-3.5 h-3.5" />
                                )}
                                {t("table.updateCard")}
                            </button>
                        </div>
                    );
                }

                const activeReq = p.refundRequests?.[0];
                return (
                    <div className="flex items-center justify-end gap-2">
                        {p.status === "succeeded" && !activeReq && (p.amount || p.total_amount || 0) > 0 && (
                            <button
                                onClick={() => setRefundTargetId(p.id)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 dark:bg-red-500/5 dark:hover:bg-red-500/10 text-red-655 dark:text-red-400 rounded-lg text-xs transition duration-300 font-medium shrink-0 cursor-pointer border border-transparent hover:border-red-500/20"
                            >
                                {t("resolution.requestRefund")}
                            </button>
                        )}
                        {activeReq && (
                            <button
                                onClick={() => {
                                    setActiveCase(activeReq);
                                    setActiveCasePayment(p);
                                }}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition duration-300 font-medium shrink-0 cursor-pointer border ${activeReq.status === "MORE_INFO_NEEDED"
                                    ? "bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 animate-pulse border-amber-300/30"
                                    : "bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border-transparent"
                                    }`}
                            >
                                <LifeBuoy className="w-3.5 h-3.5" />
                                {activeReq.status === "MORE_INFO_NEEDED"
                                    ? t("resolution.moreInfoNeeded")
                                    : `${t("resolution.openCenter")} (${getStatusLabel(activeReq.status)})`}
                            </button>
                        )}
                        {p.licenseKey && (
                            <button
                                onClick={() =>
                                    setModalConfig({
                                        isOpen: true,
                                        view: "license",
                                        files: [],
                                        licenseKey: p.licenseKey,
                                    })
                                }
                                className="inline-flex items-center gap-2 px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-255 rounded-lg text-xs transition duration-300 font-medium shrink-0 cursor-pointer"
                            >
                                <Key className="w-3.5 h-3.5 text-zinc-400" />
                                {t("table.licenseKey")}
                            </button>
                        )}
                        {p.filesSnapshot &&
                            (() => {
                                const files = Array.isArray(p.filesSnapshot)
                                    ? p.filesSnapshot
                                    : JSON.parse((p.filesSnapshot as any) || "[]");
                                if (files.length === 0) return null;
                                return (
                                    <button
                                        className="inline-flex items-center gap-2 px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-255 rounded-lg text-xs transition duration-300 font-medium shrink-0 cursor-pointer"
                                        onClick={() => {
                                            setModalConfig({
                                                isOpen: true,
                                                view: "files",
                                                files,
                                                licenseKey: undefined,
                                            });
                                        }}
                                    >
                                        <Download className="w-3.5 h-3.5 text-zinc-400" />
                                        {t("table.digitalFiles")}
                                    </button>
                                );
                            })()
                        }
                        {p.entitlementGrants?.map((grant: any) => {
                            const isGithub = grant.type === "GITHUB";
                            const isDiscord = grant.type === "DISCORD";
                            const isFramer = grant.type === "FRAMER";

                            if (isGithub) {
                                if (grant.status === "pending" || grant.status === "failed") {
                                    return (
                                        <a
                                            key={grant.id}
                                            href={grant.oauthUrl || "#"}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 px-3 py-1.5 bg-zinc-900 dark:bg-zinc-200 text-zinc-100 dark:text-black hover:opacity-90 rounded-lg text-xs transition duration-300 font-medium shrink-0 cursor-pointer"
                                        >
                                            <GitBranch className="w-3.5 h-3.5" />
                                            Connect GitHub
                                        </a>
                                    );
                                } else if (grant.status === "delivered") {
                                    return (
                                        <a
                                            key={grant.id}
                                            href={`https://github.com/${grant.githubRepo}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-500/10 text-green-600 dark:text-green-400 rounded-lg text-xs font-medium shrink-0 border border-green-500/20"
                                        >
                                            <GitBranch className="w-3.5 h-3.5" />
                                            GitHub ({grant.githubUsername || "Invited"})
                                        </a>
                                    );
                                } else {
                                    return (
                                        <span key={grant.id} className="text-zinc-400 text-xs italic">
                                            GitHub {grant.status}
                                        </span>
                                    );
                                }
                            }

                            if (isDiscord) {
                                if (grant.status === "pending" || grant.status === "failed") {
                                    return (
                                        <a
                                            key={grant.id}
                                            href={grant.oauthUrl || "#"}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#5865F2] hover:bg-[#4752C4] text-white rounded-lg text-xs transition duration-300 font-medium shrink-0 cursor-pointer"
                                        >
                                            <MessageSquare className="w-3.5 h-3.5" />
                                            Connect Discord
                                        </a>
                                    );
                                } else if (grant.status === "delivered") {
                                    return (
                                        <span
                                            key={grant.id}
                                            className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-500/10 text-green-600 dark:text-green-400 rounded-lg text-xs font-medium shrink-0 border border-green-500/20"
                                        >
                                            <MessageSquare className="w-3.5 h-3.5" />
                                            Discord ({grant.discordUsername || "Connected"})
                                        </span>
                                    );
                                } else {
                                    return (
                                        <span key={grant.id} className="text-zinc-400 text-xs italic">
                                            Discord {grant.status}
                                        </span>
                                    );
                                }
                            }

                            if (isFramer) {
                                return (
                                    <a
                                        key={grant.id}
                                        href={grant.framerRemixLink || "#"}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 px-3 py-1.5 bg-zinc-900 dark:bg-zinc-200 text-zinc-100 dark:text-black hover:opacity-90 rounded-lg text-xs transition duration-300 font-medium shrink-0 cursor-pointer"
                                    >
                                        <Layers className="w-3.5 h-3.5" />
                                        Framer Template
                                    </a>
                                );
                            }

                            return null;
                        })}
                        {(() => {
                            const hasLicense = !!p.licenseKey;
                            const files = Array.isArray(p.filesSnapshot)
                                ? p.filesSnapshot
                                : JSON.parse((p.filesSnapshot as any) || "[]");
                            const hasFiles = files.length > 0;
                            const hasGrants = p.entitlementGrants && p.entitlementGrants.length > 0;
                            if (!hasLicense && !hasFiles && !hasGrants && p.status === "succeeded") {
                                return (
                                    <span className="text-zinc-400 text-xs italic">
                                        {t("table.noEntitlements")}
                                    </span>
                                );
                            }
                            return null;
                        })()}
                    </div>
                );
            },
        },
        {
            id: "invoice",
            label: t("table.invoice"),
            align: "center",
            hideMenu: true,
            renderCell: (p) => {
                const isFailed =
                    (p.status as string) === "failed" ||
                    (p.status as string) === "past_due" ||
                    p.status === "requires_payment_method" ||
                    p.status === "requires_customer_action";
                if (isFailed) {
                    return <span className="text-zinc-400 text-xs italic">—</span>;
                }
                const pid = p.whopId || p.payment_id || p.id;
                return (
                    <div className="flex items-center justify-end">
                        <a
                            href={`/en/transactions/payments/${pid}/print`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-200 rounded-lg text-xs transition duration-300 font-medium shrink-0 cursor-pointer"
                        >
                            <FileText className="w-3.5 h-3.5 text-zinc-400" />
                            {t("table.invoice")}
                        </a>
                    </div>
                );
            },
        },
    ];

    const tableState = useDataTable({
        initialColumns: columns.map((c) => ({
            id: c.id!,
            label: c.label as string,
            align: c.align as any,
            hideMenu: c.hideMenu,
        })),
        initialSort: { key: "created_at", direction: "desc" },
    });

    const [pageNumber, setPageNumber] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [isEditColumnsOpen, setIsEditColumnsOpen] = useState(false);

    const paginatedPayments = useMemo(() => {
        const start = (pageNumber - 1) * pageSize;
        return initialPayments.slice(start, start + pageSize);
    }, [initialPayments, pageNumber, pageSize]);

    const fallbackT = (key: string) => t("modal." + key);

    return (
        <>
            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex flex-col gap-1.5">
                        <h2 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                            {t("resolution.paymentsTitle")}
                        </h2>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400">
                            {t("resolution.paymentsDesc")}
                        </p>
                    </div>

                    <div className="flex items-center gap-3 self-end sm:self-auto">
                        <DataTableViewOptions
                            columns={columns.map((c) => ({ id: c.id!, label: c.label as string }))}
                            visibleColumns={tableState.visibleColumns}
                            onToggleVisibility={tableState.toggleVisibility}
                            isOpen={isEditColumnsOpen}
                            onToggleOpen={() => setIsEditColumnsOpen(!isEditColumnsOpen)}
                            onClose={() => setIsEditColumnsOpen(false)}
                            bt={(key) => key}
                        />
                    </div>
                </div>

                <div className="w-full overflow-x-auto min-w-0">
                    <PaginatedDataTable
                        data={paginatedPayments}
                        columns={columns}
                        tableState={tableState}
                        loading={false}
                        minWidth="min-w-[1100px]"
                        emptyText={t("table.noPayments")}
                        getKey={(p) => p.id}
                        bt={(key) => key}
                        pagination={{
                            pageSize,
                            setPageSize,
                            pageNumber,
                            setPageNumber,
                            totalCount: initialPayments.length,
                        }}
                    />
                </div>
            </div>

            {/* Entitlements Modal */}
            <EntitlementsModal
                isOpen={modalConfig.isOpen}
                onClose={() => setModalConfig({ ...modalConfig, isOpen: false })}
                view={modalConfig.view}
                files={modalConfig.files}
                licenseKey={modalConfig.licenseKey}
                t={fallbackT}
            />




            {/* Retry Payment Checkout — CheckoutModal.tsx scroll pattern */}
            {activeSessionId && (
                <div className="fixed inset-0 z-[120] bg-black/70 backdrop-blur-sm flex items-center justify-center p-6 overflow-y-auto">
                    <div className="relative w-full max-w-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 rounded-2xl shadow-2xl my-auto">
                        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-zinc-100 dark:border-zinc-900">
                            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                                <CreditCard className="w-5 h-5 text-zinc-500" />
                                {t("table.updateCardInformation")}
                            </h3>
                            <button
                                onClick={() => setActiveSessionId(null)}
                                className="p-1 rounded-md text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="w-full">
                            <SolifynCheckout
                                key={isDarkTheme ? 'dark' : 'light'}
                                sessionId={activeSessionId}
                                theme={isDarkTheme ? "dark" : "light"}
                                environment={isSandbox ? "sandbox" : "production"}
                                embedBaseUrl={process.env.NEXT_PUBLIC_SOLIFYN_EMBED_URL || 'https://app.solifyn.com'}
                                returnUrl={typeof window !== "undefined" ? window.location.href : "/"}
                                onComplete={() => {
                                    toast.success(t("table.toastUpdateSuccess"));
                                    setActiveSessionId(null);
                                    if (typeof window !== "undefined") window.location.reload();
                                }}
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* Request Refund Modal */}
            {refundTargetId && (
                <RequestRefundModal
                    paymentId={refundTargetId}
                    token={token}
                    isSandbox={isSandbox}
                    onClose={() => setRefundTargetId(null)}
                />
            )}

            {/* Resolution Center Modal */}
            {activeCase && (
                <ResolutionCenterModal
                    activeCase={activeCase}
                    activeCasePayment={activeCasePayment}
                    token={token}
                    isSandbox={isSandbox}
                    onClose={() => {
                        setActiveCase(null);
                        setActiveCasePayment(null);
                    }}
                    onCaseUpdate={(updated) => setActiveCase(updated)}
                />
            )}
        </>
    );
}

"use client";

import { useState, useMemo, useEffect } from "react";
import { useDataTable, ColumnDef, PaginatedDataTable, DataTableViewOptions } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { DetailedDate } from "@/components/ui/DetailedDate";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { ISharedMembership } from "../../types";
import { useParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";
import { Loader2, CreditCard, Ban, X, RefreshCw } from "lucide-react";
import { SolifynCheckout } from "@solifyn/checkout/react";
import { useTranslations } from "next-intl";
import { CopyButton } from "@/components/ui/CopyButton";

interface Props {
    initialMemberships: ISharedMembership[];
    businessId: string;
    token?: string;
    isSandbox: boolean;
}

export function MembershipsTableClient({ initialMemberships, businessId, token: propToken, isSandbox }: Props) {
    const params = useParams();
    const token = propToken || (params?.token as string);
    const t = useTranslations("SharedPortal");

    const [updatingId, setUpdatingId] = useState<string | null>(null);
    const [cancelingId, setCancelingId] = useState<string | null>(null);
    const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
    const [activeSessionId, setActiveSessionId] = useState<string | null>(null);

    const isDarkTheme = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
    // baseUrl is determined by isSandbox prop (server-authoritative), not cookie/localStorage
    const portalBaseUrl = isSandbox
        ? (process.env.NEXT_PUBLIC_API_URL_TEST || 'http://localhost:8001')
        : (process.env.NEXT_PUBLIC_API_URL_LIVE || 'http://localhost:8000');

    // Lock body scroll while the checkout embed is open (same pattern as CheckoutModal)
    useEffect(() => {
        if (activeSessionId) {
            document.body.style.overflow = 'hidden';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [activeSessionId]);

    const handleUpdateCard = async (membershipId: string, planId?: string, currency?: string) => {
        try {
            setUpdatingId(membershipId);
            const res = await apiFetch("/checkout/setup-configuration", {
                method: "POST",
                isPublic: true,
                baseUrl: portalBaseUrl,
                body: {
                    companyId: businessId,
                    currency: currency || "usd",
                    membershipId,
                    planId,
                }
            }) as { id: string; purchase_url: string };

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

    const handleCancel = async (membershipId: string) => {
        try {
            setCancelingId(membershipId);
            await apiFetch(`/customers/customer-portal/subscriptions/${membershipId}/cancel`, {
                method: "POST",
                isPublic: true,
                baseUrl: portalBaseUrl,
                body: { token }
            });
            toast.success(t("table.toastCancelSuccess"));
            setConfirmCancelId(null);
            if (typeof window !== "undefined") {
                window.location.reload();
            }
        } catch (err: any) {
            console.error(err);
            toast.error(err.message || t("table.toastCancelError"));
        } finally {
            setCancelingId(null);
        }
    };

    const handleUncancel = async (membershipId: string) => {
        try {
            setUpdatingId(membershipId);
            await apiFetch(`/customers/customer-portal/subscriptions/${membershipId}/uncancel`, {
                method: "POST",
                isPublic: true,
                baseUrl: portalBaseUrl,
                body: { token }
            });
            toast.success(t("table.toastUncancelSuccess"));
            if (typeof window !== "undefined") {
                window.location.reload();
            }
        } catch (err: any) {
            console.error(err);
            toast.error(err.message || t("table.toastUncancelError"));
        } finally {
            setUpdatingId(null);
        }
    };

    const columns: ColumnDef<ISharedMembership>[] = [
        {
            id: 'membershipId',
            label: t("table.membershipId") || "Membership ID",
            align: 'left',
            renderCell: (m) => (
                <div className="flex items-center gap-1.5 text-zinc-650 dark:text-zinc-300 group/copy">
                    <span className="group-hover/copy:text-zinc-900 dark:group-hover/copy:text-zinc-200 transition-colors font-mono text-sm tracking-tight">
                        {m.id}
                    </span>
                    <CopyButton value={m.id} />
                </div>
            )
        },
        {
            id: 'memberId',
            label: t("table.memberId") || "Member ID",
            align: 'left',
            renderCell: (m) => {
                const memberId = m.member?.id || "";
                return (
                    <div className="flex items-center gap-1.5 text-zinc-650 dark:text-zinc-300 group/copy">
                        <span className="group-hover/copy:text-zinc-900 dark:group-hover/copy:text-zinc-200 transition-colors font-mono text-sm tracking-tight">
                            {memberId || '—'}
                        </span>
                        {memberId && <CopyButton value={memberId} />}
                    </div>
                );
            }
        },
        {
            id: 'product',
            label: t("table.product"),
            align: 'left',
            renderCell: (m) => (
                <span className="font-medium text-zinc-955 dark:text-zinc-200 py-1 block">
                    {m.product?.title || t("table.premiumSubscription")}
                </span>
            )
        },
        {
            id: 'status',
            label: t("table.status"),
            align: 'center',
            renderCell: (m) => {
                let displayStatus = m.payment_collection_paused ? 'paused' : m.status;
                let combinedLabel: string | null = null;

                if (m.cancel_at_period_end && m.renewal_period_end && m.status !== 'canceled') {
                    const end = new Date(m.renewal_period_end);
                    const diff = end.getTime() - Date.now();
                    if (diff > 0) {
                        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
                        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                        displayStatus = 'canceling';
                        const timeStr = days > 0 ? `${days}d ${hours}h` : `${hours}h`;
                        combinedLabel = t("table.cancelingIn", { time: timeStr });
                    }
                }

                return (
                    <StatusBadge status={displayStatus} t={(k: string) => k.replace('status.', '')}>
                        {combinedLabel}
                    </StatusBadge>
                );
            }
        },
        {
            id: 'billing_type',
            label: t("table.billingType"),
            align: 'left',
            renderCell: (m) => {
                if (!m.renewal_period_end) {
                    return <span className="text-zinc-555 dark:text-zinc-300 text-sm">{t("table.oneTime")}</span>;
                }
                const end = new Date(m.renewal_period_end);
                const diff = end.getTime() - Date.now();
                if (diff <= 0) {
                    return <span className="text-red-500 text-sm">{t("table.expired")}</span>;
                }
                const days = Math.floor(diff / (1000 * 60 * 60 * 24));
                const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const timeStr = days > 0 ? `${days}d ${hours}h` : `${hours}h`;
                return (
                    <div className="flex flex-col">
                        <span className="text-blue-600 dark:text-blue-400 text-sm">{t("table.subscription")}</span>
                        <span className="text-xs text-zinc-500 dark:text-zinc-400">
                            {t("table.renewsIn", { time: timeStr })}
                        </span>
                    </div>
                );
            }
        },
        {
            id: 'expiration',
            label: t("table.expiration"),
            align: 'left',
            renderCell: (m) => m.renewal_period_end ? (
                <DetailedDate date={m.renewal_period_end} />
            ) : (
                <span className="text-zinc-400 text-sm">—</span>
            )
        },
        {
            id: 'joined_at',
            label: t("table.joined"),
            align: 'left',
            renderCell: (m) => <DetailedDate date={m.joined_at || m.created_at} />
        },
        {
            id: 'actions',
            label: t("table.actions"),
            align: 'right',
            renderCell: (m) => {
                const isFullyCanceled = m.status === 'canceled' || m.status === 'expired';
                const isPendingCancellation = m.cancel_at_period_end && !isFullyCanceled;
                const planId = m.plan?.id || m.planId;

                return (
                    <div className="flex items-center justify-end gap-2">
                        {!m.cancel_at_period_end && !isFullyCanceled && (
                            <button
                                onClick={() => handleUpdateCard(m.id, planId, m.currency)}
                                disabled={updatingId === m.id}
                                title={t("table.updateCardInformation")}
                                className="px-3 py-1.5 bg-zinc-900 dark:bg-zinc-200 text-zinc-100 dark:text-black hover:opacity-90 rounded-lg text-xs transition duration-300 font-medium flex items-center gap-1 disabled:opacity-50 shrink-0 cursor-pointer"
                            >
                                {updatingId === m.id ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                    <CreditCard className="w-3.5 h-3.5" />
                                )}
                                {t("table.updateCard")}
                            </button>
                        )}

                        {!m.cancel_at_period_end && !isFullyCanceled && (
                            <button
                                onClick={() => setConfirmCancelId(m.id)}
                                disabled={cancelingId === m.id}
                                title={t("table.cancelSubscription")}
                                className="px-3 py-1.5 bg-zinc-150 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-850 dark:text-zinc-200 rounded-lg text-xs transition duration-300 font-medium flex items-center gap-1 disabled:opacity-50 shrink-0 cursor-pointer"
                            >
                                <Ban className="w-3.5 h-3.5" />
                                {t("table.cancel")}
                            </button>
                        )}

                        {isPendingCancellation && (
                            <button
                                onClick={() => handleUncancel(m.id)}
                                disabled={updatingId === m.id}
                                title={t("table.uncancel")}
                                className="px-3 py-1.5 bg-emerald-600 dark:bg-emerald-500 text-white hover:opacity-90 rounded-lg text-xs transition duration-300 font-medium flex items-center gap-1 disabled:opacity-50 shrink-0 cursor-pointer"
                            >
                                {updatingId === m.id ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                    <RefreshCw className="w-3.5 h-3.5" />
                                )}
                                {t("table.uncancel")}
                            </button>
                        )}

                        {isFullyCanceled && (
                            <span className="text-xs text-zinc-400 italic">{t("table.noActionsAvailable")}</span>
                        )}
                    </div>
                );
            }
        }
    ];

    const [pageNumber, setPageNumber] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [isEditColumnsOpen, setIsEditColumnsOpen] = useState(false);

    const paginatedMemberships = useMemo(() => {
        const start = (pageNumber - 1) * pageSize;
        return initialMemberships.slice(start, start + pageSize);
    }, [initialMemberships, pageNumber, pageSize]);

    const tableState = useDataTable({
        initialColumns: columns.map(c => ({ id: c.id!, label: c.label as string, align: c.align as any, hideMenu: c.hideMenu })),
        initialSort: { key: 'joined_at', direction: 'desc' }
    });

    return (
        <div className="relative space-y-4">
            <div className="flex justify-end mb-2">
                <DataTableViewOptions
                    columns={columns.map(c => ({ id: c.id!, label: c.label as string }))}
                    visibleColumns={tableState.visibleColumns}
                    onToggleVisibility={tableState.toggleVisibility}
                    isOpen={isEditColumnsOpen}
                    onToggleOpen={() => setIsEditColumnsOpen(!isEditColumnsOpen)}
                    onClose={() => setIsEditColumnsOpen(false)}
                    bt={(key) => key}
                />
            </div>

            <div className="w-full overflow-x-auto min-w-0">
                <PaginatedDataTable
                    data={paginatedMemberships}
                    columns={columns}
                    tableState={tableState}
                    loading={false}
                    minWidth="min-w-[1000px]"
                    emptyText={t("table.noMemberships")}
                    getKey={(m) => m.id}
                    bt={(key) => key}
                    pagination={{
                        pageSize,
                        setPageSize,
                        pageNumber,
                        setPageNumber,
                        totalCount: initialMemberships.length
                    }}
                />
            </div>

            {/* Premium Confirm Modal for Cancellation */}
            <ConfirmModal
                isOpen={!!confirmCancelId}
                onClose={() => setConfirmCancelId(null)}
                onConfirm={() => confirmCancelId && handleCancel(confirmCancelId)}
                title={t("table.cancelSubscription")}
                description={
                    <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                        {t("table.confirmCancelDesc")}
                    </p>
                }
                confirmText={t("table.yesCancelSubscription")}
                cancelText={t("table.keepSubscription")}
                isDestructive={true}
                isLoading={!!cancelingId}
            />

            {/* Embedded Setup Checkout Modal — CheckoutModal.tsx scroll pattern:
                overflow-y-auto on the fixed backdrop so IT scrolls, my-auto on the
                inner card so it's centred when short and scrollable when tall. */}
            {activeSessionId && (
                <div className="fixed inset-0 z-[120] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
                    {/* Inner card: no fixed height — grows naturally. my-auto keeps it
                        centred when the viewport is tall enough; backdrop scrolls otherwise. */}
                    <div className="relative w-full max-w-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl my-auto">
                        {/* Modal Header */}
                        <div className="flex items-center justify-between p-3 border-b border-zinc-100 dark:border-zinc-900">
                            <h3 className="text-zinc-900 dark:text-zinc-100 flex items-center gap-2 font-semibold">
                                <CreditCard className="w-5 h-5 text-zinc-500" />
                                {t("table.updateCardInformation")}
                            </h3>
                            <button
                                onClick={() => setActiveSessionId(null)}
                                className="p-1.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-300 rounded-md transition cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Embed renders at its own natural height; backdrop scrolls */}
                        <div className="w-full p-6 overflow-y-auto bg-white dark:bg-[#1A1A1A]">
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
                                    if (typeof window !== "undefined") {
                                        window.location.reload();
                                    }
                                }}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

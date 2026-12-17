"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { SharedTabId, ISharedPortalData } from "../types";
import { PaymentsTableClient } from "./tables/payments-table.client";
import { MembershipsTableClient } from "./tables/memberships-table.client";
import { RefundsTableClient } from "./tables/refunds-table.client";
import { CustomerPortalMetersClient } from "./customer-portal-meters.client";
import { CreditCard, Package, Undo2, Gauge, Mail, Calendar, User, LogOut } from "lucide-react";
import { useTranslations } from "next-intl";
import { Select } from "@/components/ui/Select";

interface Props {
    data: ISharedPortalData;
    initialTab: SharedTabId;
    token: string;
    locale: string;
    isSandbox: boolean;
}

export function CustomerPortalView({ data, initialTab, token, locale, isSandbox }: Props) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const t = useTranslations("SharedPortal");

    const [activeTab, setActiveTab] = useState<SharedTabId>(initialTab);

    const safeT = (key: string, fallback: string) => {
        try {
            return t(key);
        } catch {
            return fallback;
        }
    };

    const handleBusinessChange = (businessId: string) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("businessId", businessId);
        router.push(`${pathname}?${params.toString()}`, { scroll: false });
    };

    // Sync isSandbox mode into cookie/localStorage so legacy client code paths
    // (e.g. any remaining window.location checks) stay consistent.
    useEffect(() => {
        if (isSandbox) {
            document.cookie = "solifyn_is_live=false; path=/; max-age=86400";
            localStorage.setItem("solifyn_is_live", "false");
        } else {
            document.cookie = "solifyn_is_live=true; path=/; max-age=86400";
            localStorage.setItem("solifyn_is_live", "true");
        }
    }, [isSandbox]);

    useEffect(() => {
        const tab = searchParams.get("tab") as SharedTabId;
        if (tab && tab !== activeTab) {
            setActiveTab(tab);
        }
    }, [searchParams]);

    const tabs = [
        { id: 'payments' as const, label: t("tabs.payments"), icon: CreditCard, count: data.payments.length },
        { id: 'memberships' as const, label: t("tabs.memberships"), icon: Package, count: data.memberships.total_count },
        { id: 'refunds' as const, label: t("tabs.refunds"), icon: Undo2, count: data.refunds.length },
        { id: 'meters' as const, label: t("tabs.meters"), icon: Gauge, count: data.meters.length },
    ];

    const handleTabChange = (tabId: SharedTabId) => {
        setActiveTab(tabId);
        const params = new URLSearchParams(searchParams.toString());
        params.set("tab", tabId);
        router.push(`${pathname}?${params.toString()}`, { scroll: false });
    };

    const memberSinceDate = new Date(data.customer.createdAt).toLocaleDateString(locale === 'vi' ? 'vi-VN' : 'en-US', {
        month: 'short',
        year: 'numeric'
    });

    if (!data.business) {
        return (
            <div className="max-w-md mx-auto py-12 px-4 space-y-8">
                <div className="space-y-2 text-center">
                    <h1 className="text-xl font-normal text-zinc-900 dark:text-zinc-100 tracking-tight normal-case">
                        {safeT("selectBusiness", "Select a business")}
                    </h1>
                    <p className="text-sm text-zinc-400 dark:text-zinc-500 font-normal normal-case">
                        {safeT("selectBusinessDesc", "Choose one of the businesses you have interacted with to view your payments and subscriptions.")}
                    </p>
                </div>

                <div className="space-y-1">
                    {data.businesses?.map((b) => (
                        <button
                            key={b.id}
                            onClick={() => handleBusinessChange(b.id)}
                            className="w-full flex items-center justify-between py-3 border-b border-zinc-100 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors duration-150 cursor-pointer font-normal text-left bg-transparent"
                        >
                            <span className="flex items-center gap-3">
                                <span className="w-6 h-6 rounded border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-xs font-normal text-zinc-400 dark:text-zinc-500 normal-case bg-transparent">
                                    {b.title?.charAt(0) || "B"}
                                </span>
                                <span className="text-sm font-normal normal-case">{b.title}</span>
                            </span>
                            <span className="text-xs text-zinc-400 dark:text-zinc-500 font-normal normal-case">
                                {safeT("viewPortal", "view portal")} &rarr;
                            </span>
                        </button>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 min-h-[500px]">
            {/* Sidebar Left - Minimalist & Modern without heavy bg */}
            <aside className="w-full lg:w-60 shrink-0 flex flex-col justify-between py-1">
                <div className="space-y-8">
                    <div className="text-sm font-semibold text-zinc-400 dark:text-zinc-300 tracking-wider px-3">
                        {t("portalNavigation")}
                    </div>

                    <nav className="space-y-1.5">
                        {tabs.map((tab) => {
                            const isActive = activeTab === tab.id;
                            const Icon = tab.icon;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => handleTabChange(tab.id)}
                                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all cursor-pointer ${isActive
                                        ? "bg-zinc-100 dark:bg-zinc-700 text-zinc-950 dark:text-zinc-50 font-semibold border border-zinc-200/50 dark:border-zinc-650 shadow-none"
                                        : "text-zinc-500 dark:text-zinc-400 hover:bg-zinc-50/50 dark:hover:bg-zinc-700/40 hover:text-zinc-900 dark:hover:text-zinc-100"
                                        }`}
                                >
                                    <span className="flex items-center gap-3">
                                        <Icon className="w-4.5 h-4.5" />
                                        <span className="text-base">{tab.label}</span>
                                    </span>
                                    {tab.count !== undefined && (
                                        <span className={`text-xs px-2 py-0.5 rounded-full transition-colors ${isActive
                                            ? "bg-zinc-200 dark:bg-zinc-600 text-zinc-800 dark:text-zinc-200"
                                            : "bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400"
                                            }`}>
                                            {tab.count}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </nav>
                </div>

                {/* Customer Info Card Bottom */}
                <div className="mt-12 pt-8 border-t border-zinc-100 dark:border-zinc-900 space-y-5">
                    <div className="flex items-center gap-3 px-1">
                        <div className="overflow-hidden">
                            <div className="font-semibold text-lg text-zinc-900 dark:text-zinc-100 truncate">
                                {data.customer.name || t("customerAccount")}
                            </div>
                        </div>
                    </div>

                    <div className="border border-zinc-100 dark:border-zinc-800 rounded-xl p-3.5 space-y-2.5 text-[15px] text-zinc-600 dark:text-zinc-400 shadow-none">
                        <div className="flex items-center gap-2">
                            <Mail className="w-4 h-4 shrink-0 opacity-60 text-zinc-500" />
                            <span className="truncate">{data.customer.email}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 shrink-0 opacity-60 text-zinc-500" />
                            <span>{t("memberSince", { date: memberSinceDate })}</span>
                        </div>
                    </div>



                    <a
                        href={`/${locale}/customer-portal/login?expiredToken=${token}&businessId=${data.business?.id || ""}`}
                        className="w-full flex items-center justify-center gap-2 py-2.5 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-xl text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:text-zinc-955 dark:hover:text-zinc-100 transition-all active:scale-[0.98] cursor-pointer shadow-none"
                    >
                        <LogOut className="w-4 h-4" />
                        {t("logout")}
                    </a>
                </div>
            </aside>

            {/* Main Content Area Right */}
            <div className="flex-1 min-h-[400px] min-w-0 w-full">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -12 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                    >
                        {activeTab === 'payments' && (
                            <PaymentsTableClient initialPayments={data.payments} businessId={data.business?.id || ""} token={token} isSandbox={isSandbox} />
                        )}
                        {activeTab === 'memberships' && (
                            <MembershipsTableClient initialMemberships={data.memberships.items} businessId={data.business?.id || ""} token={token} isSandbox={isSandbox} />
                        )}
                        {activeTab === 'refunds' && (
                            <RefundsTableClient initialRefunds={data.refunds} token={token} isSandbox={isSandbox} />
                        )}
                        {activeTab === 'meters' && (
                            <CustomerPortalMetersClient
                                meters={data.meters}
                                memberships={data.memberships.items.filter(
                                    (m) => m.plan?.planType === "usage" || m.plan?.planType === "usage_based"
                                )}
                            />
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}

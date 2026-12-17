"use client";

import { ISharedPortalMeter, ISharedMembership } from "../types";
import { Gauge, Package, Calendar, Clock, BarChart3 } from "lucide-react";
import { DetailedDate } from "@/components/ui/DetailedDate";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useTranslations } from "next-intl";

interface Props {
    meters: ISharedPortalMeter[];
    memberships: ISharedMembership[];
}

export function CustomerPortalMetersClient({ meters, memberships }: Props) {
    const t = useTranslations("SharedPortal");

    return (
        <div className="space-y-8 font-sans">
            {/* Active & Past Packages Section */}
            <div className="space-y-4">
                <h3 className="text-lg font-medium text-zinc-900 dark:text-zinc-200 flex items-center gap-2">
                    <Package className="w-5 h-5 text-zinc-400" />
                    {t("membershipPackages")}
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                    {memberships.length > 0 ? (
                        memberships.map((m) => {
                            const isCanceled = m.status === "canceled" || m.status === "expired";
                            return (
                                <div
                                    key={m.id}
                                    className={`p-5 rounded-2xl border transition-all ${isCanceled
                                        ? "bg-zinc-50/50 dark:bg-zinc-950/20 border-zinc-200 dark:border-zinc-900 opacity-75"
                                        : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 shadow-sm hover:shadow-md"
                                        }`}
                                >
                                    <div className="flex items-start justify-between mb-4">
                                        <div>
                                            <h4 className="font-medium text-zinc-955 dark:text-zinc-200">
                                                {m.product?.title || t("premiumSubscription")}
                                            </h4>
                                            <p className="text-xs text-zinc-400 mt-1">ID: {m.id}</p>
                                        </div>
                                        <StatusBadge status={m.status} t={(k: string) => k.replace("status.", "")} />
                                    </div>

                                    <div className="space-y-2 text-sm text-zinc-500 dark:text-zinc-400">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="w-4 h-4 text-zinc-400 shrink-0" />
                                            <span>
                                                {t("joinedLabel")} <DetailedDate date={m.joined_at || m.created_at} />
                                            </span>
                                        </div>
                                        {m.renewal_period_end && (
                                            <div className="flex items-center gap-2">
                                                <Clock className="w-4 h-4 text-zinc-400 shrink-0" />
                                                <span>
                                                    {isCanceled ? t("expiredLabel") : t("renewsLabel")}
                                                    <DetailedDate date={m.renewal_period_end} />
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div className="col-span-2 py-10 text-center border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl">
                            <p className="text-sm text-zinc-400 italic">{t("noPackageHistory")}</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Usage Metrics Section */}
            <div className="space-y-4 pt-4">
                <h3 className="text-lg font-medium text-zinc-900 dark:text-zinc-200 flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-zinc-400" />
                    {t("resourceUsage")}
                </h3>

                <div className="grid gap-6 sm:grid-cols-2">
                    {meters.length > 0 ? (
                        meters.map((meter) => {
                            // Find any associated plan metrics or thresholds in costs
                            const costDetails = meter.costs?.[0];
                            const costValue = costDetails?.cost || 0;

                            return (
                                <div
                                    key={meter.id}
                                    className="p-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm hover:shadow-md transition-all space-y-4"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-250/20 dark:border-zinc-700/30 flex items-center justify-center text-zinc-900 dark:text-zinc-200 shadow-sm">
                                                <Gauge className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <h4 className="font-semibold text-zinc-900 dark:text-zinc-200">
                                                    {meter.name}
                                                </h4>
                                                <p className="text-xs text-zinc-400">
                                                    {t("aggregationType", { type: meter.aggregationType.toLowerCase() })}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Stat / Current Usage */}
                                    <div className="space-y-1">
                                        <div className="flex items-baseline gap-1">
                                            <span className="text-3xl font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight">
                                                {meter.totalUsage.toLocaleString()}
                                            </span>
                                            <span className="text-sm text-zinc-400 font-medium">
                                                {meter.unit}
                                            </span>
                                        </div>
                                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                            {t("recordedUsage")}
                                        </p>
                                    </div>

                                    {/* Costs details if applicable */}
                                    {costValue > 0 && (
                                        <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/60 flex items-center justify-between text-sm">
                                            <span className="text-zinc-400">{t("overLimitCharges")}</span>
                                            <span className="font-semibold text-zinc-900 dark:text-zinc-200">
                                                ${costValue.toFixed(2)} USD
                                            </span>
                                        </div>
                                    )}
                                </div>
                            );
                        })
                    ) : (
                        <div className="col-span-2 py-12 text-center border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl">
                            <p className="text-sm text-zinc-400 italic">{t("noUsageTracking")}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

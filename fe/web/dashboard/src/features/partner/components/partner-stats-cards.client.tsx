"use client";

import { useTranslations } from "next-intl";
import {
  ChartNoAxesCombined,
  CircleDollarSign,
  Hourglass,
  Landmark,
  MousePointerClick,
  UserPlus,
} from "lucide-react";
import { PartnerStats } from "../types";

interface PartnerStatsCardsProps {
  stats: PartnerStats;
}

export function PartnerStatsCards({ stats }: PartnerStatsCardsProps) {
  const t = useTranslations("Partner");

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-5">
      {/* Pending Balance */}
      <div className="p-5 rounded-xl border border-zinc-200 dark:border-white/10 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            {t("pending")}
          </span>
          <Hourglass className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
        </div>
        <div className="mt-4">
          <span className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-200">
            ${stats.pending.toFixed(2)}
          </span>
          <p className="text-[10px] text-zinc-400 mt-1 dark:text-zinc-600 leading-tight">
            {t("daysPending")}
          </p>
        </div>
      </div>

      {/* Available Balance */}
      <div className="p-5 rounded-xl border border-zinc-200 dark:border-white/10 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            {t("available")}
          </span>
          <Landmark className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
        </div>
        <div className="mt-4">
          <span className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-200">
            ${stats.available.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Paid Out */}
      <div className="p-5 rounded-xl border border-zinc-200 dark:border-white/10 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            {t("transferred")}
          </span>
          <CircleDollarSign className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
        </div>
        <div className="mt-4">
          <span className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-200">
            ${stats.transferred.toFixed(2)}
          </span>
          <p className="text-[10px] text-zinc-600 mt-1 dark:text-zinc-400">
            {t("transferredToLedger")}
          </p>
        </div>
      </div>

      {/* Total Earned */}
      <div className="p-5 rounded-xl border border-zinc-300 dark:border-white/15 flex flex-col justify-between relative overflow-hidden group">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
            {t("totalEarned")}
          </span>
          <ChartNoAxesCombined className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
        </div>
        <div className="mt-4">
          <span className="text-2xl font-semibold tracking-tight text-zinc-955 dark:text-zinc-200">
            ${stats.totalEarned.toFixed(2)}
          </span>
          <p className="text-[10px] text-zinc-400 mt-1 dark:text-zinc-600 font-medium">
            {t("totalEarnedHint")}
          </p>
        </div>
      </div>

      {/* Link Clicks */}
      <div className="p-5 rounded-xl border border-zinc-200 dark:border-white/10 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            {t("clicks")}
          </span>
          <MousePointerClick className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
        </div>
        <div className="mt-4">
          <span className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-200">
            {stats.partnerClicksCount || 0}
          </span>
        </div>
      </div>

      {/* Referred Signups */}
      <div className="p-5 rounded-xl border border-zinc-200 dark:border-white/10 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            {t("signups")}
          </span>
          <UserPlus className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
        </div>
        <div className="mt-4">
          <span className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-200">
            {stats.partnerSignupsCount || 0}
          </span>
        </div>
      </div>
    </div>
  );
}

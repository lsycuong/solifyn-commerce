"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { UsersRound } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PartnerStats, ReferredBusiness, CommissionLedger } from "../types";
import { fetchPartnerStats, fetchReferredBusinesses, fetchPartnerCommissions } from "../services/partner";
import { PartnerStatsCards } from "./partner-stats-cards.client";
import { PartnerReferralInfo } from "./partner-referral-info.client";
import { PartnerChart } from "./partner-chart.client";
import { ReferredBusinessesTable } from "./referred-businesses-table.client";
import { CommissionHistoryTable } from "./commission-history-table.client";

interface PartnerDashboardClientProps {
  initialStats: PartnerStats;
  initialReferred: ReferredBusiness[];
  initialCommissions: CommissionLedger[];
}

export function PartnerDashboardClient({
  initialStats,
  initialReferred,
  initialCommissions,
}: PartnerDashboardClientProps) {
  const t = useTranslations("Partner");
  const queryClient = useQueryClient();

  const { data: stats } = useQuery({
    queryKey: ["partnerStats"],
    queryFn: fetchPartnerStats,
    initialData: initialStats,
    staleTime: 30_000,
  });

  const { data: referred = [] } = useQuery({
    queryKey: ["partnerReferred"],
    queryFn: fetchReferredBusinesses,
    initialData: initialReferred,
    staleTime: 30_000,
  });

  const { data: commissions = [] } = useQuery({
    queryKey: ["partnerCommissions"],
    queryFn: fetchPartnerCommissions,
    initialData: initialCommissions,
    staleTime: 30_000,
  });

  const handleRefreshAll = () => {
    void queryClient.invalidateQueries({ queryKey: ["partnerStats"] });
    void queryClient.invalidateQueries({ queryKey: ["partnerReferred"] });
    void queryClient.invalidateQueries({ queryKey: ["partnerCommissions"] });
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-200 flex items-center gap-2.5">
            <UsersRound className="w-7 h-7 text-zinc-600 dark:text-zinc-400" />
            {t("title")}
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 text-sm md:text-base max-w-2xl">
            {t("subtitle")}
          </p>
        </div>
      </div>

      {stats?.partnerCode && (
        <>
          {/* Stats Cards */}
          <PartnerStatsCards stats={stats} />

          {/* Referral Link */}
          <PartnerReferralInfo stats={stats} referredCount={referred.length} />

          {/* Earnings Chart (Full Row) */}
          <PartnerChart commissions={commissions} />

          {/* Referred Businesses Table */}
          <ReferredBusinessesTable referred={referred} />

          {/* Commission History Table */}
          <CommissionHistoryTable commissions={commissions} />
        </>
      )}
    </div>
  );
}

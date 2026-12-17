
import { apiFetch, isRedirectError } from "@/lib/api-server";
import { PartnerDashboardClient } from "./partner-dashboard.client";
import { PartnerStats, ReferredBusiness, CommissionLedger } from "../types";

export async function PartnerDashboardServer() {
  let stats: PartnerStats = {
    partnerCode: null,
    pending: 0,
    available: 0,
    transferred: 0,
    totalEarned: 0,
    partnerClicksCount: 0,
    partnerSignupsCount: 0,
    chartData: [],
  };
  let referred: ReferredBusiness[] = [];
  let commissions: CommissionLedger[] = [];

  try {
    stats = await apiFetch("/partner/stats");
  } catch (error: any) {
    if (isRedirectError(error)) throw error;
    console.error("Failed to fetch partner stats on server:", error);
  }

  try {
    const referredRes = await apiFetch("/partner/referred-businesses");
    referred = referredRes || [];
  } catch (error: any) {
    if (isRedirectError(error)) throw error;
    console.error("Failed to fetch referred businesses on server:", error);
  }

  try {
    const commissionsRes = await apiFetch("/partner/commissions");
    commissions = commissionsRes || [];
  } catch (error: any) {
    if (isRedirectError(error)) throw error;
    console.error("Failed to fetch partner commissions on server:", error);
  }

  return (
    <PartnerDashboardClient
      initialStats={stats}
      initialReferred={referred}
      initialCommissions={commissions}
    />
  );
}

import { apiFetch } from "@/lib/api";
import { PartnerStats, ReferredBusiness, CommissionLedger } from "../types";

export async function fetchPartnerStats(): Promise<PartnerStats> {
  return apiFetch("/partner/stats");
}

export async function fetchReferredBusinesses(): Promise<ReferredBusiness[]> {
  const res = await apiFetch("/partner/referred-businesses");
  return res || [];
}

export async function fetchPartnerCommissions(): Promise<CommissionLedger[]> {
  const res = await apiFetch("/partner/commissions");
  return res || [];
}


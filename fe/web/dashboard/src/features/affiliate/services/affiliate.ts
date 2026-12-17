import { apiFetch } from "@/lib/api";
import {
  ProgramSettings,
  ProgramConnection,
  ProgramLedgerEntry,
  EarningsStats,
  EarningsConnection,
  EarningsLedgerEntry,
  MarketplaceStore
} from "../types";

// --- API METHODS ---

export async function fetchMarketplace(): Promise<MarketplaceStore[]> {
  const res = await apiFetch("/affiliate/marketplace");
  return res || [];
}

export async function joinProgram(targetBusinessId: string): Promise<ProgramConnection> {
  return apiFetch("/affiliate/marketplace/join", {
    method: "POST",
    body: { targetBusinessId },
  });
}

export async function fetchProgramSettings(): Promise<ProgramSettings> {
  return apiFetch("/affiliate/program/settings");
}

export async function saveProgramSettings(data: {
  commissionRate: number;
  calculationMode: string;
  showOnMarketplace: boolean;
  approvalMode: string;
  isActive: boolean;
}): Promise<unknown> {
  return apiFetch("/affiliate/program/settings", {
    method: "POST",
    body: data,
  });
}

export async function saveOverride(data: {
  productId?: string;
  collectionId?: string;
  commissionRate: number;
  calculationMode: string;
  isActive: boolean;
  showOnMarketplace?: boolean;
  approvalMode?: string;
}): Promise<unknown> {
  return apiFetch("/affiliate/program/override", {
    method: "POST",
    body: data,
  });
}

export async function deleteOverride(overrideId: string): Promise<unknown> {
  return apiFetch(`/affiliate/program/override/${overrideId}`, {
    method: "DELETE",
  });
}

export async function fetchProgramConnections(): Promise<ProgramConnection[]> {
  const res = await apiFetch("/affiliate/program/connections");
  return res || [];
}

export async function approveConnection(connectionId: string): Promise<unknown> {
  return apiFetch(`/affiliate/program/connections/${connectionId}/approve`, {
    method: "POST",
  });
}

export async function rejectConnection(connectionId: string): Promise<unknown> {
  return apiFetch(`/affiliate/program/connections/${connectionId}/reject`, {
    method: "POST",
  });
}

export async function archiveConnection(connectionId: string): Promise<unknown> {
  return apiFetch(`/affiliate/program/connections/${connectionId}/archive`, {
    method: "POST",
  });
}

export async function fetchProgramLedger(): Promise<ProgramLedgerEntry[]> {
  const res = await apiFetch("/affiliate/program/ledger");
  return res || [];
}

export async function fetchEarningsStats(): Promise<EarningsStats> {
  return apiFetch("/affiliate/earnings/stats");
}

export async function fetchEarningsConnections(): Promise<EarningsConnection[]> {
  const res = await apiFetch("/affiliate/earnings/connections");
  return res || [];
}

export async function fetchEarningsLedger(): Promise<EarningsLedgerEntry[]> {
  const res = await apiFetch("/affiliate/earnings/ledger");
  return res || [];
}

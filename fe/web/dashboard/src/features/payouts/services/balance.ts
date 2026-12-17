import { apiFetch } from "@/lib/api";
import { BalanceListResponse, BalanceSummary } from "../types";

export interface FetchBalancesParams {
  pageNumber?: number;
  pageSize?: number;
  search?: string;
  eventType?: string;
  currency?: string;
  createdAtGte?: string;
  createdAtLte?: string;
}

/**
 * Fetches a list of balance entries with optional filters.
 * Can be used in both RSC and Client components.
 */
export async function getBalances(
  params: FetchBalancesParams = {},
  fetcher = apiFetch
): Promise<BalanceListResponse> {
  const query = new URLSearchParams();
  
  if (params.pageNumber) query.append("pageNumber", params.pageNumber.toString());
  if (params.pageSize) query.append("pageSize", params.pageSize.toString());
  if (params.search) query.append("search", params.search);
  if (params.eventType && params.eventType !== 'all') query.append("eventType", params.eventType);
  if (params.currency && params.currency !== 'all') query.append("currency", params.currency);
  if (params.createdAtGte) query.append("createdAtGte", params.createdAtGte);
  if (params.createdAtLte) query.append("createdAtLte", params.createdAtLte);

  return fetcher(`/balances?${query.toString()}`);
}

/**
 * Fetches the balance summary.
 */
export async function getBalanceSummary(
  params: Omit<FetchBalancesParams, 'pageNumber' | 'pageSize'> = {},
  fetcher = apiFetch
): Promise<BalanceSummary> {
  const query = new URLSearchParams();
  
  if (params.search) query.append("search", params.search);
  if (params.eventType && params.eventType !== 'all') query.append("eventType", params.eventType);
  if (params.currency && params.currency !== 'all') query.append("currency", params.currency);
  if (params.createdAtGte) query.append("createdAtGte", params.createdAtGte);
  if (params.createdAtLte) query.append("createdAtLte", params.createdAtLte);

  return fetcher(`/balances/summary?${query.toString()}`);
}

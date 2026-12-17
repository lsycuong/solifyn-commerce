import { apiFetch } from "@/lib/api";

import { 
  subDays, startOfDay, endOfDay, 
  startOfWeek, endOfWeek, 
  startOfMonth, endOfMonth, 
  startOfYear, endOfYear,
  subMonths, subYears
} from "date-fns";

export async function fetchLedgerData(timeframe: string, productId?: string, start?: string | null, end?: string | null) {
  const getTimeframeRange = (id: string) => {
    const now = new Date();
    switch (id) {
      case "today": return { start: startOfDay(now), end: endOfDay(now) };
      case "yesterday": {
        const y = subDays(now, 1);
        return { start: startOfDay(y), end: endOfDay(y) };
      }
      case "thisWeek": return { start: startOfWeek(now), end: endOfWeek(now) };
      case "thisMonth": return { start: startOfMonth(now), end: endOfMonth(now) };
      case "lastMonth": {
        const lm = subMonths(now, 1);
        return { start: startOfMonth(lm), end: endOfMonth(lm) };
      }
      case "thisYear": return { start: startOfYear(now), end: endOfYear(now) };
      case "lastYear": {
        const ly = subYears(now, 1);
        return { start: startOfYear(ly), end: endOfYear(ly) };
      }
      case "30d": return { start: subDays(now, 29), end: now };
      case "allTime": return { start: null, end: null };
      case "custom": return { 
        start: start ? startOfDay(new Date(start)) : null, 
        end: end ? endOfDay(new Date(end)) : null 
      };
      default: return { start: subDays(now, 29), end: now };
    }
  };

  const range = getTimeframeRange(timeframe);
  const params = new URLSearchParams();
  if (range.start) params.append("createdAtGte", range.start.toISOString());
  if (range.end) params.append("createdAtLte", range.end.toISOString());
  
  params.append("pageSize", "5000");
  params.append("pageNumber", "1");
  if (productId && productId !== 'all') {
    params.append("productId", productId);
  }
  
  const res = await apiFetch(`/balances?${params.toString()}`);
  return res.items || res || [];
}

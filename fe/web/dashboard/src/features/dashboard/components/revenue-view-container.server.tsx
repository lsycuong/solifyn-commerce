import { apiFetch, isRedirectError } from "@/lib/api-server";
import { processLedgerData } from "../lib/data-processor";
import { RevenueViewWrapper } from "./revenue-view-wrapper.client";
import { 
  subDays, startOfDay, endOfDay, 
  startOfWeek, endOfWeek, 
  startOfMonth, endOfMonth, 
  startOfYear, endOfYear,
  subMonths, subYears
} from "date-fns";

interface RevenueViewContainerProps {
  timeframe: string;
  mode: 'total' | 'net';
  chartType: 'daily' | 'cumulative';
  productId?: string;
  start?: string;
  end?: string;
}

export async function RevenueViewContainer({ timeframe, mode, chartType, productId = 'all', start, end }: RevenueViewContainerProps) {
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

  let allItems: any[] = [];
  try {
    const queryParams = new URLSearchParams(params);
    queryParams.append("pageSize", "5000");
    queryParams.append("pageNumber", "1");
    if (productId && productId !== 'all') {
      queryParams.append("productId", productId);
    }

    const res = await apiFetch(`/balances?${queryParams.toString()}`);
    if (res?.items) {
      allItems = res.items;
    }
  } catch (err: any) {
    if (isRedirectError(err)) throw err;
    console.error("Failed to fetch ledger data on server:", err);
  }

  const processedData = processLedgerData(allItems, timeframe, mode, chartType);

  return (
    <RevenueViewWrapper 
      processedData={processedData} 
      mode={mode} 
      chartType={chartType} 
      timeframe={timeframe}
    />
  );
}

"use client";

import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchLedgerData } from "../services/ledger";
import { processLedgerData } from "../lib/data-processor";
import { RevenueView } from "./revenue-view.client";

interface RevenueViewWrapperProps {
  processedData: any;
  mode: 'total' | 'net';
  chartType: 'daily' | 'cumulative';
  timeframe: string;
}

export function RevenueViewWrapper({ processedData, mode: initialMode, chartType: initialChartType, timeframe: initialTimeframe }: RevenueViewWrapperProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const mode = (searchParams.get("mode") as 'total' | 'net') || initialMode || 'total';
  const chartType = (searchParams.get("chartType") as 'daily' | 'cumulative') || initialChartType || 'daily';
  const timeframe = searchParams.get("revenue_timeframe") || initialTimeframe || '30d';
  const productId = searchParams.get("productId") || "all";
  const start = searchParams.get("revenue_start") || undefined;
  const end = searchParams.get("revenue_end") || undefined;

  const { data: rawData = [] } = useQuery({
    queryKey: ['ledger', timeframe, productId, start, end],
    queryFn: () => fetchLedgerData(timeframe, productId, start, end),
    initialData: [],
    enabled: true,
  });

  // If query hasn't returned yet, use server data. 
  // Once query returns (even if initialData is used), it will re-process.
  const displayData = rawData.length > 0 
    ? processLedgerData(rawData, timeframe, mode, chartType)
    : processedData;

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set(name, value);
      return params.toString();
    },
    [searchParams]
  );

  const onToggleMode = (newMode: 'total' | 'net') => {
    router.push(pathname + "?" + createQueryString("mode", newMode), { scroll: false });
  };

  const onToggleChartType = () => {
    const newType = chartType === 'daily' ? 'cumulative' : 'daily';
    router.push(pathname + "?" + createQueryString("chartType", newType), { scroll: false });
  };

  return (
    <RevenueView 
      data={displayData} 
      mode={mode} 
      chartType={chartType} 
      onToggleMode={onToggleMode}
      onToggleChartType={onToggleChartType}
      isLive={true} 
      timeframe={timeframe}
    />
  );
}

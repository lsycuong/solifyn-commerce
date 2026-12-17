"use client";

import { useState, useMemo, useCallback } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { CommissionLedger } from "../types";

export type ChartMode = "daily" | "cumulative";

function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function startOfDay(date: Date) {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

function endOfDay(date: Date) {
  const next = new Date(date);
  next.setHours(23, 59, 59, 999);
  return next;
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function getTimeframeRange(
  timeframe: string,
  customStart: string,
  customEnd: string,
  fallbackStart: Date,
) {
  const today = startOfDay(new Date());
  const yesterday = addDays(today, -1);

  if (timeframe === "custom" && customStart && customEnd) {
    return {
      start: startOfDay(new Date(`${customStart}T00:00:00`)),
      end: endOfDay(new Date(`${customEnd}T00:00:00`)),
    };
  }

  if (timeframe === "today") {
    return { start: today, end: endOfDay(today) };
  }

  if (timeframe === "yesterday") {
    return { start: yesterday, end: endOfDay(yesterday) };
  }

  if (timeframe === "thisWeek") {
    const start = addDays(today, -today.getDay());
    return { start, end: endOfDay(today) };
  }

  if (timeframe === "thisMonth") {
    return {
      start: new Date(today.getFullYear(), today.getMonth(), 1),
      end: endOfDay(today),
    };
  }

  if (timeframe === "lastMonth") {
    const start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const end = new Date(today.getFullYear(), today.getMonth(), 0, 23, 59, 59, 999);
    return { start, end };
  }

  if (timeframe === "thisYear") {
    return {
      start: new Date(today.getFullYear(), 0, 1),
      end: endOfDay(today),
    };
  }

  if (timeframe === "lastYear") {
    return {
      start: new Date(today.getFullYear() - 1, 0, 1),
      end: new Date(today.getFullYear() - 1, 11, 31, 23, 59, 59, 999),
    };
  }

  if (timeframe === "allTime") {
    return { start: startOfDay(fallbackStart), end: endOfDay(today) };
  }

  return { start: addDays(today, -29), end: endOfDay(today) };
}

export function usePartnerChart(commissions: CommissionLedger[]) {
  const tDashboard = useTranslations("Dashboard");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [isChartFilterOpen, setIsChartFilterOpen] = useState(false);

  const chartTfKey = "partner_revenue_timeframe";
  const chartStartKey = "partner_revenue_start";
  const chartEndKey = "partner_revenue_end";
  const chartModeKey = "partner_revenue_mode";

  const chartTimeframe = searchParams.get(chartTfKey) || "30d";
  const chartCustomStart = searchParams.get(chartStartKey) || "";
  const chartCustomEnd = searchParams.get(chartEndKey) || "";
  const chartMode = (searchParams.get(chartModeKey) === "cumulative"
    ? "cumulative"
    : "daily") as ChartMode;

  const timeframes = useMemo(
    () => [
      { id: "today", label: tDashboard("filters.today") },
      { id: "yesterday", label: tDashboard("filters.yesterday") },
      { id: "thisWeek", label: tDashboard("filters.thisWeek") },
      { id: "thisMonth", label: tDashboard("filters.thisMonth") },
      { id: "lastMonth", label: tDashboard("filters.lastMonth") },
      { id: "30d", label: tDashboard("filters.last30Days") },
      { id: "thisYear", label: tDashboard("filters.thisYear") },
      { id: "lastYear", label: tDashboard("filters.lastYear") },
      { id: "allTime", label: tDashboard("filters.allTime") },
      { id: "custom", label: tDashboard("filters.custom") },
    ],
    [tDashboard],
  );

  const buildQueryString = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value === null) {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      }
      return params.toString();
    },
    [searchParams],
  );

  const updateChartQuery = useCallback(
    (updates: Record<string, string | null>) => {
      router.push(`${pathname}?${buildQueryString(updates)}`, { scroll: false });
    },
    [buildQueryString, pathname, router],
  );

  const chartFilterLabel = useMemo(() => {
    if (chartTimeframe === "custom" && chartCustomStart && chartCustomEnd) {
      return `${chartCustomStart} - ${chartCustomEnd}`;
    }
    return (
      timeframes.find((timeframe) => timeframe.id === chartTimeframe)?.label ||
      tDashboard("filters.last30Days")
    );
  }, [chartCustomEnd, chartCustomStart, chartTimeframe, tDashboard, timeframes]);

  const chartData = useMemo(() => {
    const validCommissions = commissions.filter((commission) => commission.status !== "CANCELLED");
    const firstCommissionDate = validCommissions.reduce<Date | null>((earliest, commission) => {
      const createdAt = new Date(commission.createdAt);
      if (!earliest || createdAt < earliest) return createdAt;
      return earliest;
    }, null);

    const { start, end } = getTimeframeRange(
      chartTimeframe,
      chartCustomStart,
      chartCustomEnd,
      firstCommissionDate || addDays(new Date(), -29),
    );

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) {
      return [];
    }

    const dailyEarnings = new Map<string, number>();
    const dailyRefunds = new Map<string, number>();
    for (let cursor = startOfDay(start); cursor <= end; cursor = addDays(cursor, 1)) {
      const dateKey = toDateKey(cursor);
      dailyEarnings.set(dateKey, 0);
      dailyRefunds.set(dateKey, 0);
    }

    validCommissions.forEach((commission) => {
      const createdAt = new Date(commission.createdAt);
      if (createdAt < start || createdAt > end) return;

      const dateKey = toDateKey(createdAt);
      const amt = Number(commission.commissionAmount);
      if (amt >= 0) {
        dailyEarnings.set(dateKey, (dailyEarnings.get(dateKey) || 0) + amt);
      } else {
        dailyRefunds.set(dateKey, (dailyRefunds.get(dateKey) || 0) + Math.abs(amt));
      }
    });

    let runningE = 0;
    let runningR = 0;
    return Array.from(dailyEarnings.entries()).map(([date, earn]) => {
      const ref = dailyRefunds.get(date) || 0;
      runningE += earn;
      runningR += ref;
      return {
        date,
        earnings: chartMode === "cumulative" ? runningE : earn,
        refunds: chartMode === "cumulative" ? runningR : ref,
      };
    });
  }, [chartCustomEnd, chartCustomStart, chartMode, chartTimeframe, commissions]);

  return {
    chartData,
    chartMode,
    chartTimeframe,
    chartCustomStart,
    chartCustomEnd,
    chartFilterLabel,
    timeframes,
    isChartFilterOpen,
    setIsChartFilterOpen,
    updateChartQuery,
  };
}

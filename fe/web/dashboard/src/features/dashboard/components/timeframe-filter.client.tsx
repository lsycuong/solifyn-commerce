"use client";

import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { FilterDropdown } from "@/components/ui/FilterDropdown";
import { DateRangePicker } from "@/components/ui/DateRangePicker";
import { useState, useCallback } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { Calendar } from "lucide-react";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface TimeframeFilterProps {
  /** The URL param prefix for this tab, e.g. "revenue", "customers", "successRate" */
  tabKey: string;
  defaultTimeframe?: string;
}

export function TimeframeFilter({ tabKey, defaultTimeframe = "30d" }: TimeframeFilterProps) {
  const t = useTranslations('Dashboard');
  const tp = useTranslations('Payments');
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Scoped param names
  const tfKey = `${tabKey}_timeframe`;
  const startKey = `${tabKey}_start`;
  const endKey = `${tabKey}_end`;

  const timeframe = searchParams.get(tfKey) || defaultTimeframe;
  // Always read from URL — no local state so different tabs stay independent
  const customStart = searchParams.get(startKey) || "";
  const customEnd = searchParams.get(endKey) || "";

  const buildQueryString = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [k, v] of Object.entries(updates)) {
        if (v === null) params.delete(k);
        else params.set(k, v);
      }
      return params.toString();
    },
    [searchParams]
  );

  const setTimeframe = (tf: string) => {
    // Clear start/end when switching away from custom
    router.push(
      pathname + "?" + buildQueryString({ [tfKey]: tf, [startKey]: null, [endKey]: null }),
      { scroll: false }
    );
    setIsFilterOpen(false);
  };

  const timeframes = [
    { id: "today", label: t('filters.today') },
    { id: "yesterday", label: t('filters.yesterday') },
    { id: "thisWeek", label: t('filters.thisWeek') },
    { id: "thisMonth", label: t('filters.thisMonth') },
    { id: "lastMonth", label: t('filters.lastMonth') },
    { id: "30d", label: t('filters.last30Days') },
    { id: "thisYear", label: t('filters.thisYear') },
    { id: "lastYear", label: t('filters.lastYear') },
    { id: "allTime", label: t('filters.allTime') },
    { id: "custom", label: t('filters.custom') },
  ];

  const getLabel = () => {
    if (timeframe === 'custom' && customStart && customEnd) {
      return `${customStart} — ${customEnd}`;
    }
    return timeframes.find(tf => tf.id === timeframe)?.label || t('filters.last30Days');
  };

  return (
    <div className="flex items-center gap-3">
      <FilterDropdown
        isOpen={isFilterOpen}
        onToggle={() => setIsFilterOpen(!isFilterOpen)}
        onClose={() => setIsFilterOpen(false)}
        label={getLabel()}
        hasActiveFilters={timeframe !== defaultTimeframe}
        icon={<Calendar className="w-4 h-4" />}
        align="left"
      >
        <div className="space-y-1">
          {timeframes.map(tf => (
            <button
              key={tf.id}
              onClick={() => setTimeframe(tf.id)}
              className={cn(
                "w-full text-left px-3 py-2 rounded-lg transition-all outline-none",
                timeframe === tf.id
                  ? "bg-zinc-100 dark:bg-zinc-200/10 text-zinc-900 dark:text-zinc-200"
                  : "text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-white/5"
              )}
            >
              {tf.label}
            </button>
          ))}
        </div>
      </FilterDropdown>

      {timeframe === "custom" && (
        <DateRangePicker
          startDate={customStart}
          endDate={customEnd}
          onApply={(start, end) => {
            router.push(
              pathname + "?" + buildQueryString({ [tfKey]: "custom", [startKey]: start, [endKey]: end }),
              { scroll: false }
            );
          }}
          onClear={() => {
            router.push(
              pathname + "?" + buildQueryString({ [tfKey]: defaultTimeframe, [startKey]: null, [endKey]: null }),
              { scroll: false }
            );
          }}
          t={tp}
          align="left"
        />
      )}
    </div>
  );
}

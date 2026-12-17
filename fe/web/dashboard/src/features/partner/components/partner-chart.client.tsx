"use client";

import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import dynamic from "next/dynamic";
import { Calendar } from "lucide-react";
import { FilterDropdown } from "@/components/ui/FilterDropdown";
import { DateRangePicker } from "@/components/ui/DateRangePicker";
import { Skeleton } from "@/components/ui/Skeleton";
import { CommissionLedger } from "../types";
import { usePartnerChart } from "../hooks/use-partner-chart";

const PartnerAreaChart = dynamic(() => import("./partner-area-chart.client"), {
  ssr: false,
  loading: () => <Skeleton className="h-[230px] w-full rounded-xl animate-pulse bg-zinc-100 dark:bg-zinc-200/5" />,
});

interface PartnerChartProps {
  commissions: CommissionLedger[];
}

export function PartnerChart({ commissions }: PartnerChartProps) {
  const t = useTranslations("Partner");
  const tPayments = useTranslations("Payments");
  const { theme, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark" || theme === "dark";

  const {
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
  } = usePartnerChart(commissions);

  const colors = {
    grid: isDark ? "rgba(255, 255, 255, 0.05)" : "#e4e4e7",
    stroke: isDark ? "#e4e4e7" : "#18181b",
    fill: isDark ? "#e4e4e7" : "#18181b",
    text: isDark ? "#a1a1aa" : "#52525b",
    tooltipBg: isDark ? "#09090b" : "#ffffff",
    tooltipBorder: isDark ? "#27272a" : "#e4e4e7",
    tooltipText: isDark ? "#ffffff" : "#18181b",
  };

  return (
    <div className="p-6 rounded-xl border border-zinc-200 dark:border-white/10 space-y-4">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-200">
            {t("chartTitle")}
          </h3>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">
            {chartMode === "cumulative" ? t("chartCumulativeDesc") : t("chartDailyDesc")}
          </p>
          <div className="flex items-center gap-4 pt-2 text-xs text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-zinc-900 dark:bg-zinc-200" />
              {t("earnings") || "Earnings"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-red-500" />
              {t("refunds") || "Refunds"}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-md border border-zinc-200 dark:border-white/10 p-0.5">
            {[
              { id: "daily", label: t("chartDaily") },
              { id: "cumulative", label: t("chartCumulative") },
            ].map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => updateChartQuery({ partner_revenue_mode: mode.id })}
                className={`px-3 py-1.5 text-xs font-medium rounded-[5px] transition-all ${chartMode === mode.id
                  ? "bg-zinc-950 text-zinc-200 dark:bg-zinc-200 dark:text-zinc-950"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
                  }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <FilterDropdown
            isOpen={isChartFilterOpen}
            onToggle={() => setIsChartFilterOpen(!isChartFilterOpen)}
            onClose={() => setIsChartFilterOpen(false)}
            label={chartFilterLabel}
            hasActiveFilters={chartTimeframe !== "30d"}
            icon={<Calendar className="w-4 h-4" />}
            align="right"
          >
            <div className="space-y-1">
              {timeframes.map((tf) => (
                <button
                  key={tf.id}
                  type="button"
                  onClick={() => {
                    updateChartQuery({
                      partner_revenue_timeframe: tf.id,
                      partner_revenue_start: null,
                      partner_revenue_end: null,
                    });
                    setIsChartFilterOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg transition-all outline-none text-sm ${chartTimeframe === tf.id
                    ? "bg-zinc-100 dark:bg-zinc-200/10 text-zinc-900 dark:text-zinc-200"
                    : "text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-white/5"
                    }`}
                >
                  {tf.label}
                </button>
              ))}
            </div>
          </FilterDropdown>
          {chartTimeframe === "custom" && (
            <DateRangePicker
              startDate={chartCustomStart}
              endDate={chartCustomEnd}
              onApply={(start, end) => {
                updateChartQuery({
                  partner_revenue_timeframe: "custom",
                  partner_revenue_start: start,
                  partner_revenue_end: end,
                });
              }}
              onClear={() => {
                updateChartQuery({
                  partner_revenue_timeframe: "30d",
                  partner_revenue_start: null,
                  partner_revenue_end: null,
                });
              }}
              t={tPayments}
              align="right"
            />
          )}

        </div>
      </div>


      <div className="h-[230px] w-full relative">
        <PartnerAreaChart data={chartData} chartMode={chartMode} colors={colors} />
      </div>
    </div>
  );
}

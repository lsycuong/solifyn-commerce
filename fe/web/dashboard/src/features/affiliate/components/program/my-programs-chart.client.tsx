"use client";

import { useState, useEffect, useMemo } from "react";
import { useTranslations } from "next-intl";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Calendar } from "lucide-react";
import { useTheme } from "next-themes";
import { FilterDropdown } from "@/components/ui/FilterDropdown";
import { DateRangePicker } from "@/components/ui/DateRangePicker";
import {
  Line,
  LineChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface MyProgramsChartProps {
  data: { date: string; gross: number; commission: number; refunds: number }[];
}

export function MyProgramsChart({ data }: MyProgramsChartProps) {
  const t = useTranslations("Affiliate.programs");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);
  const tDashboard = useTranslations("Dashboard");
  const tPayments = useTranslations("Payments");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { theme, resolvedTheme } = useTheme();

  const [isChartFilterOpen, setIsChartFilterOpen] = useState(false);

  const tfKey = "program_timeframe";
  const startKey = "program_start";
  const endKey = "program_end";
  const modeKey = "program_mode";

  const timeframe = searchParams.get(tfKey) || "30d";
  const customStart = searchParams.get(startKey) || "";
  const customEnd = searchParams.get(endKey) || "";
  const chartMode = searchParams.get(modeKey) === "cumulative" ? "cumulative" : "daily";

  const isDark = resolvedTheme === "dark" || theme === "dark";
  const colors = {
    grid: isDark ? "rgba(255, 255, 255, 0.05)" : "#e4e4e7",
    gross: isDark ? "#fafafa" : "#18181b",
    commission: "#71717a",
    text: isDark ? "#a1a1aa" : "#52525b",
    tooltipBg: isDark ? "#09090b" : "#ffffff",
    tooltipBorder: isDark ? "#27272a" : "#e4e4e7",
    tooltipText: isDark ? "#ffffff" : "#18181b",
  };

  const timeframes = useMemo(() => [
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
  ], [tDashboard]);

  const updateChartQuery = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value === null) params.delete(key);
      else params.set(key, value);
    }
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const chartFilterLabel = useMemo(() => {
    if (timeframe === "custom" && customStart && customEnd) return `${customStart} - ${customEnd}`;
    return timeframes.find((item) => item.id === timeframe)?.label || tDashboard("filters.last30Days");
  }, [customEnd, customStart, timeframe, tDashboard, timeframes]);

  return (
    <div className="w-full p-6 rounded-xl border border-zinc-200 dark:border-white/10 space-y-4 ">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-1">
          <h3 className="  text-zinc-900 dark:text-zinc-200">{t("performanceChart")}</h3>
          <p className=" text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 mt-1">{t("performanceChartDesc")}</p>
          <div className="flex flex-wrap items-center gap-4 pt-2  text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-zinc-900 dark:bg-zinc-200" />{t("grossRevenue")}</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-zinc-500" />{t("commission")}</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-500" />{t("refunds")}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-md border border-zinc-200 dark:border-white/10 p-0.5 bg-zinc-50 dark:bg-zinc-900/50">
            {[
              { id: "daily", label: tDashboard("filters.daily") || "Daily" },
              { id: "cumulative", label: tDashboard("filters.cumulative") || "Cumulative" },
            ].map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => updateChartQuery({ [modeKey]: mode.id })}
                className={`px-3 py-1.5  font-medium rounded-[5px] transition-all ${chartMode === mode.id ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-200  " : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"}`}
              >
                {mode.label}
              </button>
            ))}
          </div>
          <FilterDropdown
            isOpen={isChartFilterOpen}
            onToggle={() => setIsChartFilterOpen((o) => !o)}
            onClose={() => setIsChartFilterOpen(false)}
            label={chartFilterLabel}
            hasActiveFilters={timeframe !== "30d"}
            icon={<Calendar className="w-4 h-4" />}
            align="right"
          >
            <div className="p-1 min-w-[200px]">
              {timeframes.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === "custom") updateChartQuery({ [tfKey]: "custom" });
                    else updateChartQuery({ [tfKey]: item.id, [startKey]: null, [endKey]: null });
                    setIsChartFilterOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2  rounded-md transition-colors ${timeframe === item.id ? "bg-zinc-100 dark:bg-zinc-200/10 text-zinc-900 dark:text-zinc-200 font-medium" : "text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-white/5"}`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </FilterDropdown>

          {timeframe === "custom" && (
            <DateRangePicker
              startDate={customStart}
              endDate={customEnd}
              onApply={(start, end) => updateChartQuery({ [tfKey]: "custom", [startKey]: start, [endKey]: end })}
              onClear={() => updateChartQuery({ [tfKey]: "30d", [startKey]: null, [endKey]: null })}
              t={tPayments}
              align="right"
            />
          )}
        </div>
      </div>

      <div className="h-[350px] w-full mt-4">
        {mounted ? (
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="0" vertical={false} stroke={colors.grid} />
              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                tick={{ fill: colors.text, fontSize: 13, fontWeight: 500 }}
                dy={10}
                minTickGap={35}
                tickFormatter={(tick) => {
                  const parts = tick.split("-");
                  return parts.length === 3 ? `${parts[1]}/${parts[2]}` : tick;
                }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: colors.text, fontSize: 13, fontWeight: 500 }}
                width={38}
                tickFormatter={(value) => `$${value}`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: colors.tooltipBg,
                  border: `1px solid ${colors.tooltipBorder}`,
                  borderRadius: "8px",
                  color: colors.tooltipText,
                  fontSize: "13px",
                }}
                cursor={{ stroke: colors.tooltipBorder, strokeWidth: 1 }}
                formatter={(value: unknown, name: any) => [
                  `$${Number(value).toFixed(2)}`,
                  name === "gross" ? t("grossRevenue") : name === "commission" ? t("commission") : t("refunds"),
                ]}
              />
              <Line type="monotone" dataKey="gross" stroke={colors.gross} strokeWidth={2} dot={false} activeDot={{ r: 4, fill: colors.gross, stroke: colors.tooltipBg, strokeWidth: 2 }} />
              <Line type="monotone" dataKey="commission" stroke={colors.commission} strokeWidth={2} dot={false} activeDot={{ r: 4, fill: colors.commission, stroke: colors.tooltipBg, strokeWidth: 2 }} />
              <Line type="monotone" dataKey="refunds" stroke="#ef4444" strokeWidth={2} dot={false} activeDot={{ r: 4, fill: "#ef4444", stroke: colors.tooltipBg, strokeWidth: 2 }} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="w-full h-full bg-transparent" />
        )}
      </div>
    </div>
  );
}

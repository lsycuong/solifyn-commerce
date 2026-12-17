"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export type ChartMode = "daily" | "cumulative";

interface PartnerAreaChartProps {
  data: { date: string; earnings: number; refunds: number }[];
  chartMode: ChartMode;
  colors: {
    grid: string;
    stroke: string;
    fill: string;
    text: string;
    tooltipBg: string;
    tooltipBorder: string;
    tooltipText: string;
  };
}

export default function PartnerAreaChart({
  data,
  chartMode,
  colors,
}: PartnerAreaChartProps) {
  const t = useTranslations("Partner");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-zinc-600 dark:text-zinc-400 text-xs">{t("noChartData")}</p>
      </div>
    );
  }

  if (!mounted) {
    return <div className="w-full h-full bg-transparent" />;
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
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
          width={36}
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
            name === "earnings"
              ? t("earnings") || "Earnings"
              : t("refunds") || "Refunds",
          ]}
        />
        <Line
          type="monotone"
          dataKey="earnings"
          stroke={colors.stroke}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, fill: colors.stroke, stroke: colors.tooltipBg, strokeWidth: 2 }}
        />
        <Line
          type="monotone"
          dataKey="refunds"
          stroke="#ef4444"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, fill: "#ef4444", stroke: colors.tooltipBg, strokeWidth: 2 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

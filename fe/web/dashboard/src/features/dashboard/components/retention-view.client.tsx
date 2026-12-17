"use client";

import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { fetchRetention } from "../services/retention";
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,
  Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { Users, TrendingDown, Share2 } from "lucide-react";
import { useTranslations } from "next-intl";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

// Hover vertical line plugin
const hoverLinePlugin = {
  id: 'hoverLine',
  beforeTooltipDraw(chart: any) {
    const { ctx, tooltip, chartArea: { top, bottom } } = chart;
    if (tooltip && tooltip._active && tooltip._active.length > 0) {
      const activePoint = tooltip._active[0];
      const x = activePoint.element.x;
      ctx.save();
      ctx.beginPath();
      ctx.setLineDash([4, 4]);
      ctx.moveTo(x, top);
      ctx.lineTo(x, bottom);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = document.documentElement.classList.contains('dark')
        ? 'rgba(255, 255, 255, 0.25)'
        : 'rgba(9, 9, 11, 0.25)';
      ctx.stroke();
      ctx.restore();
    }
  }
};

try {
  (Tooltip.positioners as any).cursor = function (items: any, eventPosition: any) {
    if (!items || items.length === 0) return false;
    return { x: items[0].element.x, y: eventPosition.y };
  };
} catch (_) { }

// Color helper for retention matrix cells
function getRetentionColor(value: number | null): string {
  if (value === null) return 'transparent';
  if (value === 100) return 'rgba(34, 197, 94, 0.85)';   // green-500
  if (value >= 80) return 'rgba(34, 197, 94, 0.55)';   // 80%+
  if (value >= 60) return 'rgba(234, 179, 8, 0.55)';   // yellow 60-79%
  if (value >= 40) return 'rgba(239, 68, 68, 0.5)';    // red 40-59%
  return 'rgba(185, 28, 28, 0.6)';                        // dark-red below 40%
}

function getRetentionTextColor(value: number | null): string {
  if (value === null) return 'transparent';
  if (value >= 60) return '#ffffff';
  return '#fca5a5';
}

export function RetentionView() {
  const t = useTranslations('Dashboard');
  const searchParams = useSearchParams();
  const productId = searchParams.get("productId") || "all";
  const productType = searchParams.get("productType") || "all";

  const { data, isLoading } = useQuery({
    queryKey: ['retention', productId, productType],
    queryFn: () => fetchRetention(productId, productType),
  });

  const getGridColor = () => {
    if (typeof window !== 'undefined') {
      return document.documentElement.classList.contains('dark')
        ? 'rgba(255, 255, 255, 0.05)'
        : 'rgba(9, 9, 11, 0.05)';
    }
    return 'rgba(9, 9, 11, 0.05)';
  };

  if (isLoading || !data) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-[#0d0d0d] rounded-xl border border-gray-200 dark:border-white/10 h-36" />
          <div className="bg-white dark:bg-[#0d0d0d] rounded-xl border border-gray-200 dark:border-white/10 h-36" />
        </div>
        <div className="bg-white dark:bg-[#0d0d0d] rounded-xl border border-gray-200 dark:border-white/10 h-96" />
        <div className="bg-white dark:bg-[#0d0d0d] rounded-xl border border-gray-200 dark:border-white/10 h-72" />
      </div>
    );
  }

  const activeData = data;

  const formatPct = (v: number) => `${v.toFixed(2).replace('.', ',')}%`;

  // Churn trend line chart data
  const churnTrendLabels: string[] = activeData.churnTrend?.labels || [];
  const customerChurnHistory: number[] = activeData.churnTrend?.customerChurnHistory || [];
  const revenueChurnHistory: number[] = activeData.churnTrend?.revenueChurnHistory || [];

  const churnTrendData = {
    labels: churnTrendLabels,
    datasets: [
      {
        label: t('metrics.customerChurnRate'),
        data: customerChurnHistory,
        borderColor: '#ef4444',
        backgroundColor: 'rgba(239, 68, 68, 0.15)',
        fill: true,
        borderWidth: 2,
        pointRadius: 3,
        pointHoverRadius: 5,
        pointBackgroundColor: '#ffffff',
        pointBorderColor: '#ef4444',
        pointBorderWidth: 2,
        tension: 0.4,
      },
      {
        label: t('metrics.revenueChurnRate'),
        data: revenueChurnHistory,
        borderColor: '#eab308',
        backgroundColor: 'rgba(234, 179, 8, 0.15)',
        fill: true,
        borderWidth: 2,
        pointRadius: 3,
        pointHoverRadius: 5,
        pointBackgroundColor: '#ffffff',
        pointBorderColor: '#eab308',
        pointBorderWidth: 2,
        tension: 0.4,
      }
    ]
  };

  const churnTrendOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { intersect: false, mode: 'index' as const },
    plugins: {
      legend: { display: false },
      tooltip: {
        enabled: true,
        position: 'cursor' as any,
        backgroundColor: '#09090b',
        titleColor: '#ffffff',
        titleFont: { size: 13, weight: 'bold' as const },
        bodyColor: '#a1a1aa',
        bodyFont: { size: 12 },
        padding: 12,
        cornerRadius: 8,
        displayColors: true,
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        callbacks: {
          label: function (ctx: any) {
            return `${ctx.dataset.label}: ${formatPct(ctx.raw)}`;
          }
        }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: { color: '#71717a', font: { size: 14 } }
      },
      y: {
        grid: { color: getGridColor() },
        border: { display: false },
        ticks: {
          color: '#71717a',
          font: { size: 12 },
          callback: (v: any) => `${v}%`
        }
      }
    }
  };

  // Retention matrix
  const matrix = activeData.retentionMatrix;
  const headers: string[] = matrix?.headers || [];
  const cohorts: Array<{ cohort: string; users: number; values: (number | null)[] }> = matrix?.cohorts || [];

  return (
    <div className="space-y-6">

      {/* Top 2 KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Customer Churn Rate */}
        <div className="bg-white dark:bg-[#0d0d0d] rounded-xl border border-gray-200 dark:border-white/10 p-6 space-y-3">
          <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">
            <Users className="h-4 w-4" />
            <span className="">{t('metrics.customerChurnRate')}</span>
          </div>
          <div className="text-4xl  text-gray-900 dark:text-zinc-50 tracking-tight">
            {formatPct(activeData.customerChurnRate)}
          </div>
        </div>

        {/* Revenue Churn Rate */}
        <div className="bg-white dark:bg-[#0d0d0d] rounded-xl border border-gray-200 dark:border-white/10 p-6 space-y-3">
          <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">
            <TrendingDown className="h-4 w-4" />
            <span className="">{t('metrics.revenueChurnRate')}</span>
          </div>
          <div className="text-4xl  text-gray-900 dark:text-zinc-50 tracking-tight">
            {formatPct(activeData.revenueChurnRate)}
          </div>
        </div>
      </div>

      {/* Churn Rate Trend Chart */}
      <div className="bg-white dark:bg-[#0d0d0d] rounded-xl border border-gray-200 dark:border-white/10 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-gray-900 dark:text-zinc-200  text-base">{t('metrics.churnRateTrend')}</h3>
          <div className="flex items-center gap-6">
            {/* Legend */}
            <div className="flex items-center gap-2">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#ef4444]" />
              <span className="text-xs text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">{t('metrics.customerChurnRate')}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#eab308]" />
              <span className="text-xs text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">{t('metrics.revenueChurnRate')}</span>
            </div>
            <button className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors">
              <Share2 className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="relative h-[320px] w-full">
          <Line
            data={churnTrendData}
            options={churnTrendOptions}
            plugins={[hoverLinePlugin]}
          />
        </div>
      </div>

      {/* User Retention Matrix */}
      <div className="bg-white dark:bg-[#0d0d0d] rounded-xl border border-gray-200 dark:border-white/10 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-gray-900 dark:text-zinc-200  text-base">{t('metrics.userRetentionMatrix')}</h3>
          <button className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors">
            <Share2 className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="text-left text-xs  text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 py-2 pr-4 w-20">{t('metrics.cohort')}</th>
                <th className="text-left text-xs  text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 py-2 pr-8 w-16">{t('metrics.users')}</th>
                {headers.map((h) => (
                  <th
                    key={h}
                    className="text-center text-xs  text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 py-2 px-3 min-w-[72px]"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cohorts.map((row, rowIdx) => (
                <tr
                  key={row.cohort}
                  className="border-t border-gray-100 dark:border-zinc-800 hover:bg-gray-50/50 dark:hover:bg-white/[0.02] transition-colors"
                >
                  <td className="py-3 pr-4  text-gray-800 dark:text-zinc-200">{row.cohort}</td>
                  <td className="py-3 pr-8 text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">{row.users}</td>
                  {row.values.map((val, colIdx) => {
                    const isDash = val === null;
                    const bg = getRetentionColor(val);
                    const textColor = getRetentionTextColor(val);
                    return (
                      <td key={colIdx} className="py-1 px-1 text-center">
                        {isDash ? (
                          <span className="text-zinc-600 dark:text-zinc-600 text-xs">-</span>
                        ) : (
                          <div
                            className="rounded-md py-2 px-1 text-xs  tabular-nums transition-all duration-150 hover:scale-105 cursor-default"
                            style={{ backgroundColor: bg, color: textColor }}
                          >
                            {val}%
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 mt-6 pt-4 border-t border-gray-100 dark:border-zinc-800">
          <span className="text-xs text-zinc-400 dark:text-zinc-600 dark:text-zinc-400 mr-1">{t('metrics.retentionRate')}</span>
          {[
            { label: '80%+', color: 'rgba(34, 197, 94, 0.55)' },
            { label: '60-79%', color: 'rgba(234, 179, 8, 0.55)' },
            { label: '40-59%', color: 'rgba(239, 68, 68, 0.5)' },
            { label: t('metrics.below40'), color: 'rgba(185, 28, 28, 0.6)' },
          ].map(({ label, color }) => (
            <div key={label} className="flex items-center gap-1.5">
              <span className="inline-block w-3 h-3 rounded-sm" style={{ backgroundColor: color }} />
              <span className="text-xs text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">{label}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

"use client";

import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { fetchSuccessRate } from "../services/success-rate";
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,
  ArcElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import { CheckCircle2, RefreshCw, AlertCircle, TrendingUp } from "lucide-react";
import { useTranslations } from "next-intl";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Title, Tooltip, Legend, Filler);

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

export function SuccessRateView() {
  const t = useTranslations('Dashboard');
  const searchParams = useSearchParams();
  const productId = searchParams.get("productId") || "all";
  const productType = searchParams.get("productType") || "all";
  const timeframe = searchParams.get("successRate_timeframe") || "30d";
  const start = searchParams.get("successRate_start") || undefined;
  const end = searchParams.get("successRate_end") || undefined;

  const { data, isLoading } = useQuery({
    queryKey: ['success-rate', productId, productType, timeframe, start, end],
    queryFn: () => fetchSuccessRate(productId, productType, timeframe, start, end),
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-[#0d0d0d] rounded-xl border border-gray-200 dark:border-white/10 h-80" />
          <div className="bg-white dark:bg-[#0d0d0d] rounded-xl border border-gray-200 dark:border-white/10 h-80" />
        </div>
        <div className="bg-white dark:bg-[#0d0d0d] rounded-xl border border-gray-200 dark:border-white/10 h-96" />
      </div>
    );
  }

  const formatPct = (v: number) => `${v.toFixed(2).replace('.', ',')}%`;

  // Trend Chart Options and Data
  const trendLabels = data.successRateTrend?.labels || [];
  const trendHistory = data.successRateTrend?.data || [];

  const trendChartData = {
    labels: trendLabels,
    datasets: [
      {
        label: t('metrics.successRate') || 'Success Rate',
        data: trendHistory,
        borderColor: '#22c55e',
        backgroundColor: (context: any) => {
          const ctx = context.chart.ctx;
          const gradient = ctx.createLinearGradient(0, 0, 0, 300);
          gradient.addColorStop(0, 'rgba(34, 197, 94, 0.15)');
          gradient.addColorStop(1, 'rgba(34, 197, 94, 0)');
          return gradient;
        },
        fill: true,
        borderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: '#ffffff',
        pointBorderColor: '#22c55e',
        pointBorderWidth: 2,
        tension: 0.4,
      }
    ]
  };

  const trendChartOptions = {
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
        displayColors: false,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        callbacks: {
          label: (context: any) => `${context.dataset.label}: ${formatPct(context.raw)}`
        }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: {
          color: '#94a3b8',
          font: { size: 12 },
          maxTicksLimit: 12,
          maxRotation: 0
        }
      },
      y: {
        grid: {
          color: getGridColor(),
          drawBorder: false
        },
        border: { display: false },
        beginAtZero: true,
        max: 100,
        ticks: {
          color: '#94a3b8',
          font: { size: 12 },
          callback: (v: any) => `${v}%`,
          stepSize: 25
        }
      }
    }
  };

  // Failure Reasons Doughnut Chart Options and Data
  const failureReasonsList = data.failureReasons || [];
  const validFailureReasons = failureReasonsList.filter((r: any) => r.count > 0 || r.percentage > 0);
  const failureLabels = validFailureReasons.map((r: any) => r.reason);
  const failureCounts = validFailureReasons.map((r: any) => r.count);

  const failureColorPalette = [
    '#ef4444', // Red
    '#f97316', // Orange
    '#eab308', // Yellow
    '#a855f7', // Purple
    '#3b82f6', // Blue
  ];

  const doughnutData = {
    labels: failureLabels.length > 0 ? failureLabels : [t('metrics.noPaymentFailures')],
    datasets: [
      {
        data: failureCounts.length > 0 ? failureCounts : [1],
        backgroundColor: failureLabels.length > 0
          ? failureColorPalette.slice(0, failureLabels.length)
          : ['rgba(113, 113, 122, 0.2)'],
        borderWidth: 0,
        hoverOffset: 4
      }
    ]
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        enabled: failureLabels.length > 0,
        backgroundColor: '#09090b',
        titleColor: '#ffffff',
        bodyColor: '#a1a1aa',
        padding: 12,
        cornerRadius: 8,
        displayColors: true,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
      }
    },
    cutout: '70%'
  };

  // Payments Breakdown List
  const breakdown = data.paymentsBreakdown || { total: 0, success: 0, failedNetwork: 0, failedCustomer: 0, notInitiated: 0 };
  const breakdownItems = [
    { label: t('metrics.success'), value: breakdown.success, color: 'bg-green-500' },
    { label: t('metrics.failedNetwork'), value: breakdown.failedNetwork, color: 'bg-red-400' },
    { label: t('metrics.failedCustomer'), value: breakdown.failedCustomer, color: 'bg-red-500' },
    { label: t('metrics.notInitiated'), value: breakdown.notInitiated, color: 'bg-zinc-400' }
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Payment Success Rate */}
        <div className="bg-white dark:bg-[#0d0d0d] p-6 rounded-xl border border-gray-200 dark:border-white/10 relative overflow-hidden">
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center space-x-2 text-slate-400">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              <span className="text-md  text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">{t('metrics.paymentSuccessRate')}</span>
            </div>
          </div>
          <div className="flex items-baseline space-x-3">
            <span className="text-4xl  tracking-tight text-zinc-900 dark:text-zinc-200">
              {formatPct(data.paymentSuccessRate)}
            </span>
          </div>
          <div className="mt-4 flex items-center space-x-2 text-xs text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">
            <span className="text-green-500  flex items-center gap-0.5">
              <TrendingUp className="h-3.5 w-3.5" /> {data.paymentReliabilityRate != null ? formatPct(data.paymentReliabilityRate) : '100.00%'}
            </span>
            <span>{t('metrics.paymentReliabilityRate')}</span>
          </div>
        </div>

        {/* Refund Success Rate */}
        <div className="bg-white dark:bg-[#0d0d0d] p-6 rounded-xl border border-gray-200 dark:border-white/10 relative overflow-hidden">
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center space-x-2 text-slate-400">
              <RefreshCw className="h-4 w-4 text-blue-500" />
              <span className="text-md  text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">{t('metrics.refundSuccessRate')}</span>
            </div>
          </div>
          <div className="flex items-baseline space-x-3">
            <span className="text-4xl  tracking-tight text-zinc-900 dark:text-zinc-200">
              {formatPct(data.refundSuccessRate)}
            </span>
          </div>
          <div className="mt-4 flex items-center space-x-2 text-xs text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">
            <span className="text-green-500  flex items-center gap-0.5">
              <TrendingUp className="h-3.5 w-3.5" /> {data.refundReliabilityRate != null ? formatPct(data.refundReliabilityRate) : '100.00%'}
            </span>
            <span>{t('metrics.refundReliabilityRate')}</span>
          </div>
        </div>
      </div>

      {/* Middle Section: Failure Reasons and Payments Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Failure Reasons */}
        <div className="bg-white dark:bg-[#0d0d0d] p-6 rounded-xl border border-gray-200 dark:border-white/10 flex flex-col justify-between">
          <div>
            <h3 className="text-lg  text-zinc-900 dark:text-zinc-200 mb-6">{t('metrics.failureReasons')}</h3>
            <div className="flex flex-col sm:flex-row items-center justify-around gap-6">
              <div className="relative w-40 h-40">
                <Doughnut data={doughnutData} options={doughnutOptions} />
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-xl  text-zinc-900 dark:text-zinc-200">
                    {validFailureReasons.reduce((acc: number, item: any) => acc + item.count, 0)}
                  </span>
                  <span className="text-xs text-zinc-600 dark:text-zinc-400">{t('metrics.failures')}</span>
                </div>
              </div>

              <div className="flex-1 space-y-3 w-full">
                {validFailureReasons.length > 0 ? (
                  validFailureReasons.map((item: any, idx: number) => (
                    <div key={item.reason} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: failureColorPalette[idx % failureColorPalette.length] }}
                        />
                        <span className=" text-zinc-600 dark:text-zinc-400">{item.reason}</span>
                      </div>
                      <span className=" text-zinc-900 dark:text-zinc-200">
                        {item.percentage}%
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="flex items-center justify-center h-20 text-zinc-400 dark:text-zinc-600 dark:text-zinc-400 ">
                    {t('metrics.noPaymentFailures')}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Payments Breakdown */}
        <div className="bg-white dark:bg-[#0d0d0d] p-6 rounded-xl border border-gray-200 dark:border-white/10 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg  text-zinc-900 dark:text-zinc-200">{t('metrics.paymentsBreakdown')}</h3>
              <span className=" text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">{t('metrics.total')}: {breakdown.total}</span>
            </div>
            <div className="space-y-4">
              {breakdownItems.map((item) => {
                const percentage = breakdown.total > 0 ? Math.round((item.value / breakdown.total) * 100) : 0;
                return (
                  <div key={item.label} className="space-y-1.5">
                    <div className="flex justify-between">
                      <span className=" text-zinc-600 dark:text-zinc-400">{item.label}</span>
                      <span className=" text-zinc-950 dark:text-zinc-200">
                        {item.value} ({percentage}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${item.color} rounded-full transition-all duration-500`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Success Rate Trend */}
      <div className="bg-white dark:bg-[#0d0d0d] p-6 rounded-xl border border-gray-200 dark:border-white/10">
        <h3 className="text-lg  text-zinc-900 dark:text-zinc-200 mb-6">{t('metrics.successRateTrend')}</h3>
        <div className="h-80">
          <Line data={trendChartData} options={trendChartOptions} plugins={[hoverLinePlugin]} />
        </div>
      </div>
    </div>
  );
}

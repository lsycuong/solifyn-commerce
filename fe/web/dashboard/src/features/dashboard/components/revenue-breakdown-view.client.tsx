"use client";

import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { fetchRevenueBreakdown } from "../services/revenue-breakdown";
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { Activity, TrendingUp, TrendingDown, HelpCircle, Layers } from "lucide-react";
import { useTranslations } from "next-intl";
import { getCurrencyDivisor } from "@/lib/currencies";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

const hoverLinePlugin = {
  id: 'hoverLine',
  beforeTooltipDraw(chart: any) {
    const { ctx, tooltip, chartArea: { top, bottom } } = chart;
    if (tooltip && tooltip._active && tooltip._active.length > 0) {
      const activePoint = tooltip._active[0];
      const x = activePoint.element.x;
      ctx.save();
      ctx.beginPath();
      ctx.setLineDash([4, 4]); // Dashed line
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

// Register custom tooltip positioner to follow mouse cursor Y-position
try {
  (Tooltip.positioners as any).cursor = function (items: any, eventPosition: any) {
    if (!items || items.length === 0) return false;
    return {
      x: items[0].element.x,
      y: eventPosition.y
    };
  };
} catch (_) { }

export function RevenueBreakdownView() {
  const t = useTranslations('Dashboard');
  const searchParams = useSearchParams();

  const productId = searchParams.get("productId") || "all";
  const productType = searchParams.get("productType") || "all";

  const { data, isLoading } = useQuery({
    queryKey: ['revenueBreakdown', productId, productType],
    queryFn: () => fetchRevenueBreakdown(productId, productType),
  });

  const getGridColor = () => {
    if (typeof window !== 'undefined') {
      return document.documentElement.classList.contains('dark')
        ? 'rgba(255, 255, 255, 0.05)'
        : 'rgba(9, 9, 11, 0.05)';
    }
    return 'rgba(9, 9, 11, 0.05)';
  };

  const getMonthName = (monthNum: number) => {
    const locale = typeof window !== 'undefined' ? (document.documentElement.lang || 'en') : 'en';
    if (locale.startsWith('vi')) {
      return `Tháng ${monthNum}`;
    }
    const monthNamesEn = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return monthNamesEn[monthNum - 1] || `Month ${monthNum}`;
  };

  // Revenue breakdown API always returns USD-normalised cents (usdTotal, I-3).
  // Use getCurrencyDivisor('USD') = 100 explicitly to document the USD assumption.
  const USD_DIVISOR = getCurrencyDivisor('USD');

  function formatCurrency(amountCents: number) {
    const isNegative = amountCents < 0;
    const absAmount = Math.abs(amountCents) / USD_DIVISOR;
    let formatted = "";
    if (absAmount >= 1000) {
      formatted = `${(absAmount / 1000).toFixed(1)}K`;
    } else {
      formatted = absAmount.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
    }
    return `${isNegative ? "-" : ""}$${formatted}`;
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-40 border border-dashed border-zinc-200 dark:border-white/10 rounded-xl">
        <p className="text-zinc-600 dark:text-zinc-300 animate-pulse">{t('revenue.building')}</p>
      </div>
    );
  }

  // Fallback / mock data if backend has no historical metrics yet
  // This matches high-fidelity values from user's mockup images if db is empty
  // Mock fallback data uses CENTS to match the real API contract (BE multiplies by 100)
  const defaultBreakdownData = {
    projectedARR: { value: 41000000, change: -68.74 }, // $410,000 in cents
    mrrChart: {
      labels: [3, 4, 5],
      datasets: {
        newMrr: [1500000, 1200000, 0],        // $15,000 / $12,000 / $0 in cents
        expansionMrr: [0, 9200000, 0]         // $0 / $92,000 / $0 in cents
      }
    },
    cards: {
      newMrr:       { value: 0,        change: -100.00, history: [1500000, 1200000, 0] },
      expansionMrr: { value: 0,        change: -100.00, history: [0, 9200000, 0] },
      churnedMrr:   { value: 1240000,  change: 7.68,    history: [0, 1150000, 1240000] },
      netNewMrr:    { value: -1240000, change: -113.26, history: [1500000, 9250000, -1240000] }
    }
  };

  const hasRealData = data && data.projectedARR && data.mrrChart?.labels?.length > 0;
  const activeData = hasRealData ? data : defaultBreakdownData;

  const barChartLabels = activeData.mrrChart.labels.map((num: number) => getMonthName(num));
  const newMrrDataset = activeData.mrrChart.datasets.newMrr.map((v: number) => v);
  const expansionMrrDataset = activeData.mrrChart.datasets.expansionMrr.map((v: number) => v);

  const barData = {
    labels: barChartLabels,
    datasets: [
      {
        label: t('metrics.newMrr'),
        data: newMrrDataset,
        backgroundColor: '#bef264',
        borderRadius: 4,
        barThickness: 40,
        stacked: true
      },
      {
        label: t('metrics.expansionMrr'),
        data: expansionMrrDataset,
        backgroundColor: '#3b82f6',
        borderRadius: 4,
        barThickness: 40,
        stacked: true
      }
    ]
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { intersect: false, mode: 'index' as const },
    plugins: {
      legend: { display: false },
      tooltip: {
        enabled: true,
        backgroundColor: '#09090b',
        titleColor: '#ffffff',
        titleFont: { size: 14, weight: 'normal' as const },
        bodyFont: { size: 13, weight: 'normal' as const },
        padding: 12,
        cornerRadius: 8,
        displayColors: true,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        callbacks: {
          label: function (context: any) {
            const dollars = (context.raw / USD_DIVISOR);
            const formatted = dollars >= 1000
              ? `${(dollars / 1000).toFixed(1)}K`
              : dollars.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
            return `${context.dataset.label}: $${formatted}`;
          }
        }
      }
    },
    scales: {
      x: {
        stacked: true,
        grid: { display: false },
        ticks: {
          color: '#94a3b8',
          font: { size: 14 }
        }
      },
      y: {
        stacked: true,
        grid: {
          color: getGridColor(),
          drawBorder: false
        },
        border: { display: false },
        ticks: {
          color: '#94a3b8',
          font: { size: 12 },
          callback: (v: any) => {
            const dollars = v / USD_DIVISOR;
            return dollars >= 1000 ? `$${(dollars / 1000).toFixed(0)}K` : `$${dollars.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
          }
        }
      }
    }
  };

  const sparklineOptions = (color: string) => ({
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
        bodyColor: '#ffffff',
        bodyFont: { size: 13 },
        padding: 12,
        cornerRadius: 8,
        displayColors: false,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        callbacks: {
          title: function (context: any) {
            const index = context[0].dataIndex;
            const monthNum = activeData.mrrChart.labels[index];
            return getMonthName(monthNum);
          },
          label: function (context: any) {
            const dollars = context.raw / USD_DIVISOR;
            const formatted = dollars >= 1000
              ? `${(dollars / 1000).toFixed(1)}K`
              : dollars.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
            return `$${formatted}`;
          }
        }
      }
    },
    scales: {
      x: {
        display: true,
        grid: { display: false },
        border: { display: false },
        ticks: {
          color: '#71717a',
          font: { size: 13 },
          callback: function (this: any, val: any, index: number) {
            if (index === 0) return '';
            return this.getLabelForValue(val);
          }
        }
      },
      y: { display: false }
    },
    elements: {
      point: {
        radius: 0,
        hoverRadius: 4,
        hoverBackgroundColor: '#ffffff',
        hoverBorderColor: color,
        hoverBorderWidth: 2
      },
      line: {
        tension: 0.4,
        borderWidth: 2,
        borderColor: color
      }
    }
  });

  const getSparklineData = (history: number[], color: string, fillColor: string) => ({
    labels: activeData.mrrChart.labels.map((num: number) => getMonthName(num)),
    datasets: [
      {
        data: history.map(v => v),
        fill: true,
        backgroundColor: fillColor,
        borderColor: color,
        borderWidth: 2,
        pointRadius: 0
      }
    ]
  });

  return (
    <div className="space-y-6">
      {/* Projected ARR Card */}
      <div className="bg-white dark:bg-[#0d0d0d] p-6 rounded-xl border border-gray-200 dark:border-white/10 relative overflow-hidden">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center space-x-2 text-slate-400">
            <Activity className="h-4 w-4" />
            <span className=" text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">{t('metrics.projectedARR')}</span>
            <HelpCircle className="h-4 w-4 text-zinc-300 dark:text-zinc-600 cursor-pointer" />
          </div>
        </div>
        <div className="flex items-baseline space-x-3">
          <div className="text-4xl  tracking-tight text-gray-900 dark:text-zinc-200">
            {formatCurrency(activeData.projectedARR.value)}
          </div>
          <div className={`flex items-center px-2 py-0.5 rounded-full text-xs  ${activeData.projectedARR.change >= 0
            ? 'bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400'
            : 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400'
            }`}>
            {activeData.projectedARR.change >= 0 ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
            {activeData.projectedARR.change >= 0 ? '+' : ''}{activeData.projectedARR.change.toFixed(2)}% {t('metrics.vsLastMonth')}
          </div>
        </div>
      </div>

      {/* MRR stacked bar chart */}
      <div className="bg-white dark:bg-[#0d0d0d] p-6 rounded-xl border border-gray-200 dark:border-white/10">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-2">
            <Layers className="h-4 w-4 text-zinc-400" />
            <h3 className="text-gray-800 dark:text-zinc-200  text-base">{t('metrics.mrr')}</h3>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#bef264]"></span>
              <span className="text-xs text-slate-500">{t('metrics.newMrr')}</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#3b82f6]"></span>
              <span className="text-xs text-slate-500">{t('metrics.expansionMrr')}</span>
            </div>
          </div>
        </div>
        <div className="relative h-[300px] w-full">
          <Bar data={barData} options={barOptions} key={`${getGridColor()}-mrr-stacked-bar`} plugins={[hoverLinePlugin]} />
        </div>
      </div>

      {/* 4 sub-charts/KPI boxes: 2 cards per row on large screens matching mockup exactly */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card 1: New MRR */}
        <div className="bg-white dark:bg-[#0d0d0d] rounded-xl border border-gray-200 dark:border-white/10 p-6 pb-2 flex flex-col justify-between h-[280px]">
          <div>
            <div className=" text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">{t('metrics.newMrr')}</div>
            <div className="text-3xl  text-gray-900 dark:text-zinc-50 mt-1">
              {formatCurrency(activeData.cards.newMrr.value)}
            </div>
            <div className="flex items-center space-x-2 mt-2">
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs  bg-red-500/10 text-red-500 border border-red-500/10">
                ↓ -{Math.abs(activeData.cards.newMrr.change).toFixed(2).replace('.', ',')}%
              </span>
              <span className="text-xs text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">{t('metrics.vsLastMonth')}</span>
            </div>
          </div>
          <div className="h-[140px] w-full mt-4">
            <Line
              data={getSparklineData(activeData.cards.newMrr.history, '#bef264', 'rgba(190, 242, 100, 0.05)')}
              options={sparklineOptions('#bef264')}
              plugins={[hoverLinePlugin]}
            />
          </div>
        </div>

        {/* Card 2: Expansion MRR */}
        <div className="bg-white dark:bg-[#0d0d0d] rounded-xl border border-gray-200 dark:border-white/10 p-6 pb-2 flex flex-col justify-between h-[280px]">
          <div>
            <div className=" text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">{t('metrics.expansionMrr')}</div>
            <div className="text-3xl  text-gray-900 dark:text-zinc-50 mt-1">
              {formatCurrency(activeData.cards.expansionMrr.value)}
            </div>
            <div className="flex items-center space-x-2 mt-2">
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs  bg-red-500/10 text-red-500 border border-red-500/10">
                ↓ -{Math.abs(activeData.cards.expansionMrr.change).toFixed(2).replace('.', ',')}%
              </span>
              <span className="text-xs text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">{t('metrics.vsLastMonth')}</span>
            </div>
          </div>
          <div className="h-[140px] w-full mt-4">
            <Line
              data={getSparklineData(activeData.cards.expansionMrr.history, '#3b82f6', 'rgba(59, 130, 246, 0.05)')}
              options={sparklineOptions('#3b82f6')}
              plugins={[hoverLinePlugin]}
            />
          </div>
        </div>

        {/* Card 3: Churned MRR */}
        <div className="bg-white dark:bg-[#0d0d0d] rounded-xl border border-gray-200 dark:border-white/10 p-6 pb-2 flex flex-col justify-between h-[280px]">
          <div>
            <div className=" text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">{t('metrics.churnedMrr')}</div>
            <div className="text-3xl  text-gray-900 dark:text-zinc-50 mt-1">
              {formatCurrency(activeData.cards.churnedMrr.value)}
            </div>
            <div className="flex items-center space-x-2 mt-2">
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs  bg-red-500/10 text-red-500 border border-red-500/10">
                ↑ {Math.abs(activeData.cards.churnedMrr.change).toFixed(2).replace('.', ',')}%
              </span>
              <span className="text-xs text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">{t('metrics.vsLastMonth')}</span>
            </div>
          </div>
          <div className="h-[140px] w-full mt-4">
            <Line
              data={getSparklineData(activeData.cards.churnedMrr.history, '#ef4444', 'rgba(239, 68, 68, 0.05)')}
              options={sparklineOptions('#ef4444')}
              plugins={[hoverLinePlugin]}
            />
          </div>
        </div>

        {/* Card 4: Net New MRR */}
        <div className="bg-white dark:bg-[#0d0d0d] rounded-xl border border-gray-200 dark:border-white/10 p-6 pb-2 flex flex-col justify-between h-[280px]">
          <div>
            <div className=" text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">{t('metrics.netNewMrr')}</div>
            <div className="text-3xl  text-gray-900 dark:text-zinc-50 mt-1">
              {formatCurrency(activeData.cards.netNewMrr.value)}
            </div>
            <div className="flex items-center space-x-2 mt-2">
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs  bg-red-500/10 text-red-500 border border-red-500/10">
                ↓ -{Math.abs(activeData.cards.netNewMrr.change).toFixed(2).replace('.', ',')}%
              </span>
              <span className="text-xs text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">{t('metrics.vsLastMonth')}</span>
            </div>
          </div>
          <div className="h-[140px] w-full mt-4">
            <Line
              data={getSparklineData(activeData.cards.netNewMrr.history, '#a855f7', 'rgba(168, 85, 247, 0.05)')}
              options={sparklineOptions('#a855f7')}
              plugins={[hoverLinePlugin]}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

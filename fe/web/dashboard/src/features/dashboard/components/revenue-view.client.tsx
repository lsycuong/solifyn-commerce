"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import {
   Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,
   BarElement, Title, Tooltip, Legend, Filler, ScriptableContext
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { Activity, ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { TopCountriesCard } from "./top-countries-card.client";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

(Tooltip.positioners as any).cursor = function (items: any, eventPosition: any) {
   if (!items || items.length === 0) return false;
   return {
      x: items[0].element.x,
      y: eventPosition.y
   };
};

import { ProcessedRevenueData } from "../types";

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

interface RevenueViewProps {
   data: ProcessedRevenueData;
   mode: 'total' | 'net';
   onToggleMode: (m: 'total' | 'net') => void;
   chartType: 'daily' | 'cumulative';
   onToggleChartType: () => void;
   isLive: boolean;
   timeframe: string;
}

export function RevenueView({ data, mode, onToggleMode, chartType, onToggleChartType, isLive, timeframe }: RevenueViewProps) {
   const t = useTranslations('Dashboard');
   const { theme, resolvedTheme } = useTheme();
   const isDark = resolvedTheme === "dark" || theme === "dark";
   const [lineChartData, setLineChartData] = useState<any>({ datasets: [] });
   const [growthChartData, setGrowthChartData] = useState<any>({ datasets: [] });
   const [growthRate, setGrowthRate] = useState(0);
   const [showBreakdown, setShowBreakdown] = useState(false);

   const formatUSD = (val: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

   const getGridColor = () => {
      return 'rgba(113, 113, 122, 0.15)';
   };

   // Setup Line Chart (Lime Green Gradient)
   useEffect(() => {
      if (!data) return;

      const labels = data.line?.labels || [];
      const values = data.line?.values || (labels.length > 0 ? labels.map(() => 0) : []);

      setLineChartData({
         labels,
         datasets: [{
            data: values,
            borderColor: '#bef264',
            borderWidth: 2,
            fill: true,
            backgroundColor: (context: ScriptableContext<"line">) => {
               const ctx = context.chart.ctx;
               const gradient = ctx.createLinearGradient(0, 0, 0, 400);
               gradient.addColorStop(0, 'rgba(190, 242, 100, 0.15)');
               gradient.addColorStop(0.8, 'rgba(190, 242, 100, 0)');
               return gradient;
            },
            tension: 0.4,
            pointRadius: 0,
            pointHoverRadius: 5,
            pointBackgroundColor: '#bef264'
         }]
      });
   }, [data]);

   // Setup Growth Chart
   useEffect(() => {
      if (!data || !data.growth) return;

      const vals = data.growth.values;
      const rates = vals.map((v: number, i: number) => {
         if (i === 0) return 0;
         const prev = vals[i - 1];
         return prev !== 0 ? ((v - prev) / Math.abs(prev)) * 100 : 0;
      });

      if (rates.length > 0) setGrowthRate(rates[rates.length - 1]);

      const datasets: any[] = [
         {
            type: 'line' as const,
            label: t('chart.growthTitle'),
            data: rates,
            borderColor: '#ef4444',
            borderWidth: 2,
            pointRadius: 0,
            tension: 0,
            yAxisID: 'yPercentage'
         }
      ];

      if (showBreakdown) {
         datasets.push(
            {
               type: 'bar' as const,
               label: t('filters.subscriptions'),
               data: data.growth.subValues || [],
               backgroundColor: '#bef264',
               borderRadius: 8,
               barThickness: 40,
               yAxisID: 'yAmount',
               stacked: true
            },
            {
               type: 'bar' as const,
               label: t('filters.oneTime'),
               data: data.growth.oneTimeValues || [],
               backgroundColor: '#3b82f6',
               borderRadius: 8,
               barThickness: 40,
               yAxisID: 'yAmount',
               stacked: true
            }
         );
      } else {
         datasets.push({
            type: 'bar' as const,
            label: t('revenue.total'),
            data: vals,
            backgroundColor: '#a855f7',
            borderRadius: 8,
            barThickness: 40,
            yAxisID: 'yAmount'
         });
      }

      setGrowthChartData({
         labels: data.growth.labels,
         datasets
      });
   }, [data, showBreakdown]);

   const lineOptions = {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { intersect: false, mode: 'index' as const },
      plugins: {
         legend: { display: false },
         tooltip: {
            enabled: true,
            position: 'cursor' as any,
            backgroundColor: isDark ? '#09090b' : '#ffffff',
            titleColor: isDark ? '#ffffff' : '#18181b',
            titleFont: { size: 14, weight: 'normal' as const },
            bodyColor: isDark ? '#ffffff' : '#18181b',
            bodyFont: { size: 13, weight: 'normal' as const },
            padding: 12,
            cornerRadius: 8,
            displayColors: false,
            borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : '#e4e4e7',
            borderWidth: 1,
            callbacks: {
               label: function (context: any) {
                  return `Revenue: $${context.raw.toLocaleString()}`;
               }
            }
         }
      },
      scales: {
         x: {
            grid: { display: false },
            ticks: {
               color: isDark ? '#a1a1aa' : '#52525b',
               font: { size: 13, weight: 500 as any },
               autoSkip: true,
               maxTicksLimit: 12,
               maxRotation: 0,
               minRotation: 0
            }
         },
         y: {
            grid: {
               color: getGridColor(),
               drawBorder: false
            },
            border: { display: false },
            beginAtZero: true,
            ticks: {
               color: isDark ? '#a1a1aa' : '#52525b',
               font: { size: 13, weight: 500 as any },
               callback: (v: any) => '$' + v.toLocaleString()
            }
         }
      }
   };

   const growthOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
         legend: { display: false },
         tooltip: {
            enabled: true,
            backgroundColor: isDark ? '#09090b' : '#ffffff',
            titleColor: isDark ? '#ffffff' : '#18181b',
            titleFont: { size: 14, weight: 'normal' as const },
            bodyColor: isDark ? '#ffffff' : '#18181b',
            bodyFont: { size: 13, weight: 'normal' as const },
            padding: 12,
            cornerRadius: 8,
            displayColors: false,
            borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : '#e4e4e7',
            borderWidth: 1
         }
      },
      scales: {
         x: {
            stacked: showBreakdown,
            grid: { display: false },
            ticks: {
               color: isDark ? '#a1a1aa' : '#52525b',
               font: { size: 13, weight: 500 as any },
               autoSkip: true,
               maxTicksLimit: 12,
               maxRotation: 0,
               minRotation: 0
            }
         },
         yAmount: {
            type: 'linear' as const,
            position: 'left' as const,
            stacked: showBreakdown,
            grid: {
               color: getGridColor(),
               drawBorder: false
            },
            border: { display: false },
            ticks: {
               color: isDark ? '#a1a1aa' : '#52525b',
               font: { size: 13, weight: 500 as any },
               callback: (v: any) => '$' + v.toLocaleString()
            }
         },
         yPercentage: {
            type: 'linear' as const,
            position: 'right' as const,
            grid: { display: false },
            ticks: {
               color: isDark ? '#a1a1aa' : '#52525b',
               font: { size: 13, weight: 500 as any },
               callback: (v: any) => v.toFixed(0) + '%'
            }
         }
      }
   };

   if (!data || !data.kpi) {
      return (
         <div className="flex items-center justify-center py-40 border border-dashed border-zinc-200 dark:border-white/10 rounded-xl">
            <p className=" text-zinc-600 dark:text-zinc-300 animate-pulse">{t('revenue.building')}</p>
         </div>
      );
   }

   return (
      <div className="space-y-6">
         {/* KPI Header */}
         <div className="bg-white dark:bg-[#0d0d0d] p-6 rounded-xl border border-gray-200 dark:border-white/10 relative overflow-hidden">

            <div className="flex justify-between items-start mb-4">
               <div className="flex items-center space-x-2 text-slate-400">
                  <Activity className="h-4 w-4" />
                  <span className="text-md">{t('metrics.totalRevenue')}</span>
               </div>
               <div className="bg-gray-100 dark:bg-zinc-200/5 rounded-lg p-1 flex">
                  <button onClick={() => onToggleMode('total')} className={`px-3 py-2 rounded-md transition-all ${mode === 'total' ? 'bg-white dark:bg-zinc-800  text-gray-900 dark:text-zinc-200 ' : 'text-gray-500 hover:text-gray-700 dark:hover:text-zinc-300'}`}>{t('revenue.total')}</button>
                  <button onClick={() => onToggleMode('net')} className={`px-3 py-2 rounded-md transition-all ${mode === 'net' ? 'bg-white dark:bg-zinc-800  text-gray-900 dark:text-zinc-200 ' : 'text-gray-500 hover:text-gray-700 dark:hover:text-zinc-300'}`}>{t('revenue.net')}</button>
               </div>
            </div>
            <div className="text-3xl  tracking-tight text-gray-900 dark:text-zinc-200">{formatUSD(data.kpi.mainRev)}</div>
         </div>

         {/* Line Chart Section */}
         <div className="bg-white dark:bg-[#0d0d0d] p-6 rounded-xl border border-gray-200 dark:border-white/10 ">
            <div className="flex justify-between items-center mb-8">
               <h3 className=" text-gray-800 dark:text-zinc-200 text-base">{t('chart.title')}</h3>
               <button
                  onClick={onToggleChartType}
                  className="text-gray-600  dark:text-gray-300 bg-gray-100 dark:bg-zinc-800/70 hover:bg-gray-200 dark:hover:bg-zinc-800 px-3 py-1.5 rounded-md transition-all  disabled:opacity-50"
               >
                  {chartType === 'daily' ? t('chart.showCumulative') : t('chart.showDaily')}
               </button>
            </div>
            <div className="relative h-[350px] w-full">
               <Line data={lineChartData} options={lineOptions} plugins={[hoverLinePlugin]} key={`${isDark ? 'dark' : 'light'}-${chartType}-${mode}`} />
            </div>
         </div>

         {/* Metrics + TopCountries Grid */}
         <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
            {/* Left column: metrics */}
            <div className="flex flex-col gap-4">
               <div className="bg-white dark:bg-[#0d0d0d] p-5 rounded-xl border border-gray-200 dark:border-white/10 flex flex-col justify-between h-full min-h-[100px]">
                  <p className="text-zinc-600 dark:text-zinc-300 text-base text-lg md:text-xl mb-2">{t('metrics.refunds')}</p>
                  <p className="text-xl md:text-xl  text-red-500">-{formatUSD(data.kpi.totalRefunds)}</p>
               </div>
               <div className="bg-white dark:bg-[#0d0d0d] p-5 rounded-xl border border-gray-200 dark:border-white/10 flex flex-col justify-between h-full min-h-[100px]">
                  <p className="text-zinc-600 dark:text-zinc-300 text-base text-lg md:text-xl mb-2">{t('metrics.paymentCount')}</p>
                  <p className="text-xl md:text-xl  text-blue-500">{data.kpi.orderCount}</p>
               </div>
               <div className="bg-white dark:bg-[#0d0d0d] p-5 rounded-xl border border-gray-200 dark:border-white/10 flex flex-col justify-between h-full min-h-[100px]">
                  <p className="text-zinc-600 dark:text-zinc-300 text-base text-lg md:text-xl mb-2">{t('metrics.payouts')}</p>
                  <p className="text-xl md:text-xl  text-zinc-600 dark:text-zinc-300">-{formatUSD(data.kpi.totalPayouts)}</p>
               </div>
            </div>
            {/* Right column: TopCountriesCard */}
            <div className="flex flex-col h-full">
               <TopCountriesCard timeframe={timeframe} />
            </div>
         </div>

         {/* Growth Chart Section - Full width */}
         <div className="bg-white dark:bg-[#0d0d0d] p-8 rounded-xl border border-gray-200 dark:border-white/10">
            <div className="flex justify-between items-center mb-2">
               <h3 className="text-gray-800 dark:text-zinc-200 text-lg ">{t('geo.growthTitle')}</h3>
               <button
                  onClick={() => setShowBreakdown(!showBreakdown)}
                  className="text-gray-800 dark:text-zinc-200 hover:bg-gray-100 hover:bg-gray-200/70 dark:bg-zinc-800/70 dark:hover:bg-zinc-800 px-3 py-1.5 rounded-md transition-all "
               >
                  {showBreakdown ? t('actions.hideBreakdown') : t('actions.showBreakdown')}
               </button>
            </div>
            <div className="flex items-center justify-end space-x-6 mb-6">
               {showBreakdown ? (
                  <>
                     <div className="flex items-center space-x-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#bef264]"></span>
                        <span className="text-slate-500">{t('filters.subscriptions')}</span>
                     </div>
                     <div className="flex items-center space-x-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#3b82f6]"></span>
                        <span className="text-slate-500">{t('filters.oneTime')}</span>
                     </div>
                  </>
               ) : (
                  <div className="flex items-center space-x-2">
                     <span className="w-2.5 h-2.5 rounded-full bg-[#a855f7]"></span>
                     <span className="text-slate-500">{t('revenue.total')}</span>
                  </div>
               )}
               <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444]"></span>
                  <span className="text-slate-500">{t('chart.growthTitle')}</span>
               </div>
            </div>
            <div className="h-[280px]">
               {growthChartData.datasets.length > 0 && (
                  <Bar
                     data={growthChartData}
                     options={growthOptions}
                     key={`${isDark ? 'dark' : 'light'}-growth-${chartType}-${mode}-${showBreakdown}`}
                  />
               )}
            </div>
            <div className="mt-5 pt-5 border-t border-gray-50 dark:border-zinc-800 flex justify-between items-center">
               <span className="text-slate-400">{t('revenue.analysisVsPrevious')}</span>
               <span className={` ${growthRate >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                  {growthRate >= 0 ? '+' : ''}{growthRate.toFixed(2)}%
               </span>
            </div>
         </div>
      </div>
   );
}

"use client";

import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useTheme } from "next-themes";
import { useSearchParams } from "next/navigation";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    LineController,
    Title,
    Tooltip,
    Legend,
    Filler,
    ArcElement
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { useQuery } from "@tanstack/react-query";
import { fetchLedgerData } from "@/features/dashboard/services/ledger";
import { processLedgerData } from "@/features/dashboard/lib/data-processor";
import { Activity, CreditCard } from "lucide-react";

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    LineController,
    Title,
    Tooltip,
    Legend,
    Filler,
    ArcElement
);

// Register custom tooltip positioner to follow mouse cursor Y-position
(Tooltip.positioners as any).cursor = function (items: any, eventPosition: any) {
    if (!items || items.length === 0) return false;
    return {
        x: items[0].element.x,
        y: eventPosition.y
    };
};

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

interface ProductRevenueChartProps {
    whopProductId: string;
}

export function ProductRevenueChart({ whopProductId }: ProductRevenueChartProps) {
    const t = useTranslations('ProductDetail');
    const td = useTranslations('Dashboard');
    const { theme, resolvedTheme } = useTheme();
    const isDark = resolvedTheme === "dark" || theme === "dark";
    const searchParams = useSearchParams();
    const timeframe = searchParams.get('timeframe') || 'allTime';
    const start = searchParams.get('start');
    const end = searchParams.get('end');

    const [chartType, setChartType] = useState<'daily' | 'cumulative'>('daily');

    // Fetch full ledger data for the selected timeframe and product
    const { data: rawLedgerData = [], isLoading } = useQuery({
        queryKey: ['product-ledger', whopProductId, timeframe, start, end],
        queryFn: () => fetchLedgerData(timeframe, whopProductId, start, end),
        enabled: !!whopProductId,
        staleTime: 30_000,
    });

    const displayData = useMemo(() => {
        return processLedgerData(rawLedgerData, timeframe, 'total', chartType);
    }, [rawLedgerData, timeframe, chartType]);

    const chartData = useMemo(() => {
        if (!displayData.line.labels.length) return null;
        return {
            labels: displayData.line.labels as string[],
            datasets: [
                {
                    fill: true,
                    label: 'Revenue',
                    data: displayData.line.values as number[],
                    borderColor: '#bef264',
                    borderWidth: 3,
                    backgroundColor: (context: any) => {
                        const ctx = context.chart?.ctx;
                        if (!ctx) return 'rgba(190, 242, 100, 0.1)';
                        const gradient = ctx.createLinearGradient(0, 0, 0, 400);
                        gradient.addColorStop(0, 'rgba(190, 242, 100, 0.15)');
                        gradient.addColorStop(0.8, 'rgba(190, 242, 100, 0)');
                        return gradient;
                    },
                    tension: 0.4,
                    pointRadius: 0,
                    pointHoverRadius: 6,
                    pointBackgroundColor: '#bef264',
                    pointHoverBackgroundColor: '#bef264',
                    pointHoverBorderColor: '#fff',
                    pointHoverBorderWidth: 2,
                }
            ]
        };
    }, [displayData.line]);

    const getGridColor = () => {
        return 'rgba(113, 113, 122, 0.15)';
    };

    const getChartTitle = () => {
        const revenueText = td('tabs.revenue') || "Revenue";
        let timeframeText = "";
        switch (timeframe) {
            case "today": timeframeText = td('filters.today') || "Today"; break;
            case "yesterday": timeframeText = td('filters.yesterday') || "Yesterday"; break;
            case "thisWeek": timeframeText = td('filters.thisWeek') || "This Week"; break;
            case "thisMonth": timeframeText = td('filters.thisMonth') || "This Month"; break;
            case "lastMonth": timeframeText = td('filters.lastMonth') || "Last Month"; break;
            case "30d": timeframeText = td('filters.last30Days') || "Last 30 Days"; break;
            case "thisYear": timeframeText = td('filters.thisYear') || "This Year"; break;
            case "lastYear": timeframeText = td('filters.lastYear') || "Last Year"; break;
            case "allTime": timeframeText = td('filters.allTime') || "All Time"; break;
            case "custom": timeframeText = td('filters.custom') || "Custom Range"; break;
            default: timeframeText = td('filters.last30Days') || "Last 30 Days";
        }
        return `${revenueText} (${timeframeText})`;
    };

    const chartOptions = {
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
                        return `Revenue: $${context.raw.toLocaleString('en-US')}`;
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
                    maxTicksLimit: 7,
                    callback: (v: any) => '$' + v.toLocaleString('en-US')
                }
            }
        }
    };

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative overflow-hidden">
                <div className="p-4 rounded-xl border border-zinc-200 dark:border-white/10  relative">
                    {isLoading && (
                        <div className="absolute inset-0 bg-white/50 dark:bg-black/20 backdrop-blur-[1px] rounded-xl flex items-center justify-center animate-pulse" />
                    )}
                    <div className="flex items-center gap-2 text-zinc-400 mb-4">
                        <Activity className="w-4 h-4" />
                        <span className="text-lg">{t('metrics.totalRevenue')}</span>
                    </div>
                    <div className="text-xl text-zinc-900 dark:text-zinc-200">
                        ${displayData.kpi.grossPayments.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                </div>
                <div className="p-4 rounded-xl border border-zinc-200 dark:border-white/10  relative">
                    {isLoading && (
                        <div className="absolute inset-0 bg-white/50 dark:bg-black/20 backdrop-blur-[1px] rounded-xl flex items-center justify-center animate-pulse" />
                    )}
                    <div className="flex items-center gap-2 text-zinc-400 mb-4">
                        <CreditCard className="w-4 h-4" />
                        <span className="text-lg">{t('metrics.successfulPayments')}</span>
                    </div>
                    <div className="text-xl text-zinc-900 dark:text-zinc-200">
                        {displayData.kpi.orderCount.toLocaleString('en-US')}
                    </div>
                </div>
            </div>

            <div className="p-6 rounded-xl border border-zinc-200 dark:border-white/10  relative overflow-hidden">
                {isLoading && (
                    <div className="absolute inset-0 bg-white/50 dark:bg-black/20 backdrop-blur-[1px] rounded-xl flex items-center justify-center animate-pulse" />
                )}
                <div className="flex items-center justify-between mb-8">
                    <h3 className="text-zinc-900 dark:text-zinc-200">{getChartTitle()}</h3>
                    <button
                        onClick={() => setChartType(chartType === 'daily' ? 'cumulative' : 'daily')}
                        className="px-3 py-2 hover:bg-zinc-200 dark:hover:bg-white/10 rounded-lg text-zinc-600 dark:text-gray-300 transition-all border border-transparent dark:border-zinc-800"
                    >
                        {chartType === 'daily' ? td('chart.showCumulative') : td('chart.showDaily')}
                    </button>
                </div>
                <div className="relative h-[350px] w-full flex items-center justify-center">
                    {chartData && (
                        <Line
                            key={`${isDark ? 'dark' : 'light'}-${timeframe}-${chartType}`}
                            data={chartData}
                            options={chartOptions}
                            plugins={[hoverLinePlugin]}
                        />
                    )}
                </div>
            </div>
        </div>
    );
}

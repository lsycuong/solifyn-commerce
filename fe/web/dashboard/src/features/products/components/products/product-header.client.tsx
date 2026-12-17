"use client";

import { useTranslations } from "next-intl";
import { BackButton } from "@/components/ui/BackButton";
import { FilterDropdown } from "@/components/ui/FilterDropdown";
import { DateRangePicker } from "@/components/ui/DateRangePicker";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useCallback, useState } from "react";
import { cn } from "@/lib/utils";

interface ProductHeaderProps {
    title: string;
}

export function ProductHeader({ title }: ProductHeaderProps) {
    const t = useTranslations('ProductDetail');
    const td = useTranslations('Dashboard');
    const tp = useTranslations('Payments');

    const searchParams = useSearchParams();
    const router = useRouter();
    const pathname = usePathname();

    const timeframe = searchParams.get('timeframe') || 'allTime';
    const [isTimeFilterOpen, setIsTimeFilterOpen] = useState(false);
    const [customRange, setCustomRange] = useState({
        start: searchParams.get('start') || "",
        end: searchParams.get('end') || ""
    });

    const createQueryString = useCallback(
        (name: string, value: string) => {
            const params = new URLSearchParams(searchParams.toString());
            params.set(name, value);
            return params.toString();
        },
        [searchParams]
    );

    const timeframes = [
        { id: "today", label: td('filters.today') },
        { id: "yesterday", label: td('filters.yesterday') },
        { id: "thisWeek", label: td('filters.thisWeek') },
        { id: "thisMonth", label: td('filters.thisMonth') },
        { id: "lastMonth", label: td('filters.lastMonth') },
        { id: "30d", label: td('filters.last30Days') },
        { id: "thisYear", label: td('filters.thisYear') },
        { id: "lastYear", label: td('filters.lastYear') },
        { id: "allTime", label: td('filters.allTime') },
        { id: "custom", label: td('filters.custom') },
    ];

    const handleTimeframeChange = (id: string) => {
        setIsTimeFilterOpen(false);
        router.push(pathname + '?' + createQueryString('timeframe', id), { scroll: false });
    };

    return (
        <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
                <BackButton fallbackUrl="/products" />
                <h1 className="text-xl  text-zinc-900 dark:text-zinc-200 tracking-tight">
                    {title}
                </h1>
                <div className="flex items-center gap-3">
                    <FilterDropdown
                        isOpen={isTimeFilterOpen}
                        onToggle={() => setIsTimeFilterOpen(!isTimeFilterOpen)}
                        onClose={() => setIsTimeFilterOpen(false)}
                        label={timeframes.find(tf => tf.id === timeframe)?.label || "Filter"}
                        hasActiveFilters={timeframe !== "allTime"}
                    >
                        <div className="space-y-1">
                            {timeframes.map(tf => (
                                <button
                                    key={tf.id}
                                    onClick={() => handleTimeframeChange(tf.id)}
                                    className={cn(
                                        "w-full text-left px-3 py-2 rounded-lg  transition-all outline-none",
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
                            startDate={customRange.start}
                            endDate={customRange.end}
                            onApply={(start, end) => {
                                setCustomRange({ start, end });
                                const params = new URLSearchParams(searchParams.toString());
                                params.set('timeframe', 'custom');
                                params.set('start', start);
                                params.set('end', end);
                                router.push(pathname + '?' + params.toString(), { scroll: false });
                            }}
                            onClear={() => {
                                setCustomRange({ start: "", end: "" });
                                const params = new URLSearchParams(searchParams.toString());
                                params.delete('start');
                                params.delete('end');
                                router.push(pathname + '?' + params.toString(), { scroll: false });
                            }}
                            t={tp}
                        />
                    )}
                </div>
            </div>
        </div>
    );
}

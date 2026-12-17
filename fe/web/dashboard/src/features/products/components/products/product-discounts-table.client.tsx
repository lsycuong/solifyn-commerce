"use client";

import { useTranslations } from "next-intl";
import { Copy, Tag } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { fetchProductDiscountsSummary } from "../../services/product-detail";
import {
    useDataTable,
    PaginatedDataTable,
    DataTableViewOptions,
    ColumnDef
} from "@/components/ui/data-table";
import { SearchInput } from "@/components/ui/SearchInput";
import { getCurrencySymbol, getCurrencyDivisor } from "@/lib/currencies";

interface ProductDiscountsTableProps {
    whopProductId: string;
    currency?: string;
}

interface DiscountSummary {
    code: string;
    timesUsed: number;
    totalSavings: number; // in cents
}

export function ProductDiscountsTable({ whopProductId, currency }: ProductDiscountsTableProps) {
    const t = useTranslations('ProductDetail');
    const tp = useTranslations('Payments');
    const tc = useTranslations('Customers');

    // States
    const [search, setSearch] = useState("");
    const [pageNumber, setPageNumber] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [isEditColumnsOpen, setIsEditColumnsOpen] = useState(false);

    // Queries
    const { data: summaryRes, isLoading } = useQuery({
        queryKey: ['product-discounts', whopProductId],
        queryFn: () => fetchProductDiscountsSummary(whopProductId),
        enabled: !!whopProductId,
        staleTime: 30_000,
    });

    const displayData = (summaryRes as any)?.body || summaryRes;
    const discounts: DiscountSummary[] = displayData?.items || [];

    const copyToClipboard = (text: string, e?: React.MouseEvent) => {
        e?.stopPropagation();
        navigator.clipboard.writeText(text);
    };

    const discountColumns: ColumnDef<DiscountSummary>[] = [
        {
            id: 'code',
            label: 'discounts.code',
            align: 'left',
            renderCell: (d) => (
                <div className="flex items-center gap-1.5 group/code">
                    <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 rounded-lg text-emerald-600 dark:text-emerald-400 font-medium">
                        <Tag className="w-3.5 h-3.5" />
                        {d.code}
                    </div>
                    <button
                        onClick={(e) => copyToClipboard(d.code, e)}
                        className="p-1 opacity-0 group-hover/code:opacity-100 hover:bg-zinc-100 dark:hover:bg-white/10 rounded transition-all text-zinc-400 hover:text-emerald-500"
                    >
                        <Copy className="w-3 h-3" />
                    </button>
                </div>
            )
        },
        {
            id: 'timesUsed',
            label: 'discounts.timesUsed',
            align: 'center',
            renderCell: (d) => (
                <span className="text-zinc-900 dark:text-zinc-200 font-medium">
                    {d.timesUsed}
                </span>
            )
        },
        {
            id: 'totalSavings',
            label: 'discounts.totalSavings',
            align: 'right',
            renderCell: (d) => {
                const finalCurrency = currency || 'USD';
                const divisor = getCurrencyDivisor(finalCurrency);
                const symbol = getCurrencySymbol(finalCurrency);
                return (
                    <span className="text-zinc-900 dark:text-zinc-200">
                        {symbol}{(d.totalSavings / divisor).toLocaleString('en-US', {
                            minimumFractionDigits: divisor === 1 ? 0 : divisor === 1000 ? 3 : 2
                        })}
                    </span>
                );
            }
        }
    ];

    const tableState = useDataTable({
        initialColumns: discountColumns.map(c => ({ id: c.id, label: c.label })),
        initialSort: { key: 'totalSavings', direction: 'desc' }
    });

    // Client-side filtering logic
    const filteredData = useMemo(() => {
        return discounts.filter((d: DiscountSummary) => {
            return d.code?.toLowerCase().includes(search.toLowerCase());
        });
    }, [discounts, search]);

    // Client-side sorting logic
    const sortedData = useMemo(() => {
        return [...filteredData].sort((a, b) => {
            if (!tableState.sortConfig.key) return 0;
            const direction = tableState.sortConfig.direction === 'asc' ? 1 : -1;

            let aVal = a[tableState.sortConfig.key as keyof DiscountSummary];
            let bVal = b[tableState.sortConfig.key as keyof DiscountSummary];

            if (aVal === undefined || aVal === null) return 1;
            if (bVal === undefined || bVal === null) return -1;

            if (aVal < bVal) return -1 * direction;
            if (aVal > bVal) return 1 * direction;
            return 0;
        });
    }, [filteredData, tableState.sortConfig]);

    // Client-side pagination logic
    const paginatedData = useMemo(() => {
        return sortedData.slice((pageNumber - 1) * pageSize, pageNumber * pageSize);
    }, [sortedData, pageNumber, pageSize]);

    // Custom translation adapter
    const translateLabel = (key: string) => {
        if (key === 'discounts.code') return t('discounts.code') || "Discount Code";
        if (key === 'discounts.timesUsed') return t('discounts.timesUsed') || "Usage Count";
        if (key === 'discounts.totalSavings') return t('discounts.totalSavings') || "Total Savings";
        if (key.startsWith('actions.')) return tc(key) || key;
        return key;
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-zinc-900 dark:text-zinc-200">{t('discounts.title')}</h3>
                <div className="flex items-center gap-2">
                    <SearchInput
                        placeholder={t('discounts.searchPlaceholder') || "Search discount code..."}
                        value={search}
                        onChange={(val) => { setSearch(val); setPageNumber(1); }}
                    />
                    <DataTableViewOptions
                        columns={discountColumns.map(c => ({ id: c.id, label: c.label }))}
                        visibleColumns={tableState.visibleColumns}
                        onToggleVisibility={tableState.toggleVisibility}
                        isOpen={isEditColumnsOpen}
                        onToggleOpen={() => setIsEditColumnsOpen(!isEditColumnsOpen)}
                        onClose={() => setIsEditColumnsOpen(false)}
                        bt={translateLabel}
                    />
                </div>
            </div>

            <PaginatedDataTable
                columns={discountColumns}
                data={paginatedData}
                loading={isLoading}
                tableState={tableState}
                getKey={(d) => d.code}
                bt={translateLabel}
                emptyText={t('discounts.noData') || "No discounts found for this product"}
                pagination={{
                    pageSize,
                    setPageSize: (size) => { setPageSize(size); setPageNumber(1); },
                    pageNumber,
                    setPageNumber,
                    totalCount: sortedData.length
                }}
            />
        </div>
    );
}

"use client";

import { useTranslations } from "next-intl";
import { DollarSign, Users, TrendingUp } from "lucide-react";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { fetchProductCustomersSummary } from "../../services/product-detail";
import {
    useDataTable,
    PaginatedDataTable,
    DataTableViewOptions,
    ColumnDef
} from "@/components/ui/data-table";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterDropdown, FilterActions } from "@/components/ui/FilterDropdown";
import { useRouter } from "@/i18n/routing";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { Skeleton } from "@/components/ui/Skeleton";
import { ProductCustomersSummary, CustomerSummary } from "../../types/products";
import { Country } from "country-state-city";
import { useState, useMemo } from "react";

ChartJS.register(ArcElement, Tooltip, Legend);

interface ProductCustomersProps {
    whopProductId: string;
}

export function ProductCustomers({ whopProductId }: ProductCustomersProps) {
    const t = useTranslations('Dashboard');
    const tc = useTranslations('Customers');
    const router = useRouter();

    const resolveTableTranslation = (key: string) => {
        if (key.startsWith('customers.')) {
            return t(key);
        }
        if (key.startsWith('actions.')) {
            return tc(key);
        }
        return t(key);
    };

    const { data: summary, isLoading } = useQuery<ProductCustomersSummary>({
        queryKey: ['product-customers', whopProductId],
        queryFn: () => fetchProductCustomersSummary(whopProductId),
        enabled: !!whopProductId,
        staleTime: 60_000,
    });

    // Filters state
    const [search, setSearch] = useState("");
    const [customerType, setCustomerType] = useState("all"); // 'all', 'new', 'existing'
    const [revenueTier, setRevenueTier] = useState("all"); // 'all', 'high', 'medium', 'low'
    const [pageNumber, setPageNumber] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [isEditColumnsOpen, setIsEditColumnsOpen] = useState(false);

    const displayData = (summary as any)?.body || summary;
    const customers = displayData?.customers || [];
    const badges = ["/first_badge.svg", "/second_badge.svg", "/third_badge.svg"];

    const customerColumns: ColumnDef<CustomerSummary>[] = [
        {
            id: 'name_email',
            label: 'customers.nameEmail',
            align: 'left',
            renderCell: (c) => (
                <div className="flex flex-col">
                    <span className=" text-zinc-600 dark:text-zinc-300">{c.email}</span>
                </div>
            )
        },
        {
            id: 'customer_id',
            label: 'customers.id',
            align: 'left',
            renderCell: (c) => (
                <span className="text-zinc-600 dark:text-zinc-300 ">
                    {c.customer_id}
                </span>
            )
        },
        {
            id: 'purchase_count',
            label: 'customers.purchaseCount',
            align: 'center',
            renderCell: (c) => (
                <span className="text-zinc-600 dark:text-zinc-300">
                    {c.count || 1}
                </span>
            )
        },
        {
            id: 'total',
            label: 'customers.totalRevenue',
            align: 'right',
            renderCell: (c) => (
                <span className="text-zinc-900 dark:text-zinc-200">
                    ${(c.total / 100).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
            )
        }
    ];

    const tableState = useDataTable({
        initialColumns: customerColumns.map(c => ({ id: c.id, label: c.label })),
        initialSort: { key: 'total', direction: 'desc' }
    });

    // Client-side filtering logic
    const filteredData = useMemo(() => {
        return customers.filter((c: CustomerSummary) => {
            const matchSearch =
                c.email?.toLowerCase().includes(search.toLowerCase()) ||
                c.name?.toLowerCase().includes(search.toLowerCase()) ||
                c.customer_id?.toLowerCase().includes(search.toLowerCase());

            const isNew = (c.count || 1) === 1;
            const matchType = customerType === "all" ||
                (customerType === "new" && isNew) ||
                (customerType === "existing" && !isNew);

            // total is in cents: High (>$100 = 10000 cents), Medium ($20-$100 = 2000-10000 cents), Low (<$20 = 2000 cents)
            const matchRevenue = revenueTier === "all" ||
                (revenueTier === "high" && c.total > 10000) ||
                (revenueTier === "medium" && c.total >= 2000 && c.total <= 10000) ||
                (revenueTier === "low" && c.total < 2000);

            return matchSearch && matchType && matchRevenue;
        });
    }, [customers, search, customerType, revenueTier]);

    // Client-side sorting logic
    const sortedData = useMemo(() => {
        return [...filteredData].sort((a, b) => {
            if (!tableState.sortConfig.key) return 0;
            const direction = tableState.sortConfig.direction === 'asc' ? 1 : -1;

            let aVal = a[tableState.sortConfig.key as keyof CustomerSummary];
            let bVal = b[tableState.sortConfig.key as keyof CustomerSummary];

            if (tableState.sortConfig.key === 'name_email') {
                aVal = a.email || "";
                bVal = b.email || "";
            }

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

    if (isLoading) return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="flex flex-col gap-6">
                    <Skeleton className="h-[124px] w-full rounded-xl" />
                    <Skeleton className="h-[124px] w-full rounded-xl" />
                </div>
                <Skeleton className="lg:col-span-2 h-[272px] w-full rounded-xl" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <Skeleton className="lg:col-span-7 h-96 w-full rounded-xl" />
                <Skeleton className="lg:col-span-5 h-96 w-full rounded-xl" />
            </div>
        </div>
    );

    if (!displayData) return null;

    const doughnutData = {
        labels: [t('customers.new'), t('customers.existing')],
        datasets: [{
            data: [displayData.split?.newPercentage || 0, displayData.split?.existingPercentage || 0],
            backgroundColor: ['#a855f7', '#10b981'],
            borderWidth: 0,
            cutout: '75%',
        }]
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left side: two stacked metric cards (Active and ARPU) */}
                <div className="flex flex-col gap-6 justify-between">
                    {/* Active Customers */}
                    <div className="flex-1 bg-white dark:bg-[#0d0d0d] p-5 rounded-xl border border-zinc-200 dark:border-white/10 group  transition-all duration-300 flex flex-col justify-between min-h-[124px]">
                        <div>
                            <div className="flex items-center gap-2 text-zinc-400 mb-2">
                                <Users className="w-4 h-4" />
                                <span className="">{t('customers.active')}</span>
                            </div>
                            <div className="text-xl  text-zinc-900 dark:text-zinc-200">
                                {(displayData.activeCustomers || 0).toLocaleString('en-US')}
                            </div>
                        </div>
                    </div>

                    {/* ARPU */}
                    <div className="flex-1 bg-white dark:bg-[#0d0d0d] p-5 rounded-xl border border-zinc-200 dark:border-white/10 group  transition-all duration-300 flex flex-col justify-between min-h-[124px]">
                        <div>
                            <div className="flex items-center gap-2 text-zinc-400 mb-2">
                                <DollarSign className="w-4 h-4" />
                                <span className="">{t('customers.arpu')}</span>
                            </div>
                            <div className="flex items-baseline gap-2">
                                <span className="text-xl  text-zinc-900 dark:text-zinc-200">
                                    ${(displayData.arpu / 100).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                </span>
                                <TrendingUp className="w-4 h-4 text-emerald-500" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right side: Split card spanning 2 columns of the lg:grid */}
                <div className="lg:col-span-2 bg-white dark:bg-[#0d0d0d] p-5 rounded-xl border border-zinc-200 dark:border-white/10 relative overflow-hidden flex flex-col justify-between min-h-[272px]">
                    <h3 className="text-zinc-900 dark:text-zinc-200  mb-4">{t('customers.split')}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center flex-1">
                        <div className="h-40 flex justify-center relative">
                            <Doughnut data={doughnutData} options={{ plugins: { legend: { display: false } }, maintainAspectRatio: false }} />
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                                <span className="text-xl  text-zinc-900 dark:text-zinc-200">{displayData.activeCustomers || 0}</span>
                                <span className=" text-zinc-400">{t('customers.active')}</span>
                            </div>
                        </div>
                        <div className="space-y-3">
                            <div className="p-3.5 rounded-lg border border-zinc-200 dark:border-zinc-800">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="w-2.5 h-2.5 rounded-full bg-[#a855f7]" />
                                    <span className=" text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 ">{t('customers.new')}</span>
                                </div>
                                <div className="text-lg dark:text-zinc-200  ">{(displayData.split?.newPercentage || 0).toFixed(1)}%</div>
                            </div>
                            <div className="p-3.5 rounded-lg border border-zinc-100 dark:border-zinc-800">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="w-2.5 h-2.5 rounded-full bg-[#10b981]" />
                                    <span className=" text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 ">{t('customers.existing')}</span>
                                </div>
                                <div className="text-lg dark:text-zinc-200  ">{(displayData.split?.existingPercentage || 0).toFixed(1)}%</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-white dark:bg-[#0d0d0d] p-5 rounded-xl border border-zinc-200 dark:border-white/10 flex flex-col ">
                    <h3 className="text-zinc-900 dark:text-zinc-200 text-md mb-6">{t('customers.topOfTheMonth')}</h3>
                    <div className="flex-1 flex flex-col gap-4">
                        {(displayData.topCustomers || []).slice(0, 5).map((customer: CustomerSummary, index: number) => (
                            <div key={index} className="group relative flex items-center p-3 rounded-xl border border-zinc-200 dark:border-zinc-800  transition-all duration-300">
                                <div className="relative w-12 h-12 flex-shrink-0 mr-4">
                                    <Image src={badges[index] || badges[2]} alt={`Rank ${index + 1}`} fill sizes="48px" className="object-contain" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between">
                                        <h4 className="text-zinc-900 dark:text-zinc-200 truncate pr-4 ">{customer.name}</h4>
                                        <span className="text-zinc-950 dark:text-zinc-200 ">${(customer.total / 100).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                                    </div>
                                    <div className=" text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 truncate">{customer.email}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="lg:col-span-5 bg-white dark:bg-[#0d0d0d] p-5 rounded-xl border border-zinc-200 dark:border-white/10 flex flex-col ">
                    <h3 className="text-zinc-900 dark:text-zinc-200 text-md mb-6">{t('customers.topCountries') || "Top Countries"}</h3>
                    <div className="flex-1 flex flex-col gap-4">
                        {(displayData.topCountries || []).slice(0, 5).map((country: any, index: number) => {
                            const countryInfo = Country.getCountryByCode(country.code);
                            return (
                                <div key={index} className="flex items-center p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 transition-all duration-300">
                                    <div className="relative w-10 h-7 flex-shrink-0 mr-4 rounded overflow-hidden  border border-zinc-200 dark:border-white/10">
                                        <img
                                            src={`https://flagcdn.com/${country.code.toLowerCase()}.svg`}
                                            alt={country.code}
                                            className="object-cover w-full h-full"
                                        />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between">
                                            <h4 className="text-zinc-900 dark:text-zinc-200 truncate pr-4 ">{countryInfo?.name || country.code}</h4>
                                            <span className="text-zinc-950 dark:text-zinc-200 ">${(country.total / 100).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div className="space-y-4">
                <h3 className="text-zinc-900 dark:text-zinc-200 ">{t('customers.listTitle')}</h3>

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 w-full">
                    <div className="flex flex-wrap items-center gap-3">
                        <SearchInput
                            placeholder={tc('searchPlaceholder') || "Search email, name..."}
                            value={search}
                            onChange={(val) => { setSearch(val); setPageNumber(1); }}
                        />
                        <DataTableViewOptions
                            columns={customerColumns.map(c => ({ id: c.id, label: c.label }))}
                            visibleColumns={tableState.visibleColumns}
                            onToggleVisibility={tableState.toggleVisibility}
                            isOpen={isEditColumnsOpen}
                            onToggleOpen={() => setIsEditColumnsOpen(!isEditColumnsOpen)}
                            onClose={() => setIsEditColumnsOpen(false)}
                            bt={resolveTableTranslation}
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <FilterDropdown
                            isOpen={isFilterOpen}
                            onToggle={() => setIsFilterOpen(!isFilterOpen)}
                            onClose={() => setIsFilterOpen(false)}
                            label={t('filters.timeframe') || "Filters"}
                            hasActiveFilters={customerType !== 'all' || revenueTier !== 'all'}
                            width="w-72"
                        >
                            <div className="space-y-4 p-1">
                                <div className="space-y-2">
                                    <h4 className="text-zinc-400 dark:text-zinc-600 dark:text-zinc-400   tracking-wider mb-2">
                                        {t('customers.split') || "Customer Type"}
                                    </h4>
                                    <div className="grid grid-cols-1 gap-1">
                                        {[
                                            { id: "all", label: t('filters.products') || "All Customers" },
                                            { id: "new", label: t('customers.new') || "New", activeColor: "bg-violet-500/10 text-violet-600 dark:text-violet-400 dark:bg-violet-500/20 border-violet-200/50 dark:border-violet-500/30" },
                                            { id: "existing", label: t('customers.existing') || "Existing", activeColor: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 dark:bg-emerald-500/20 border-emerald-200/50 dark:border-emerald-500/30" }
                                        ].map((s) => {
                                            const isSelected = customerType === s.id;
                                            return (
                                                <button
                                                    key={s.id}
                                                    onClick={() => setCustomerType(s.id)}
                                                    className={`flex items-center gap-2 px-3 py-2 rounded-lg  border text-left transition-all duration-200 ${isSelected
                                                        ? s.activeColor || "bg-zinc-900 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-950 border-zinc-900 dark:border-white "
                                                        : "bg-transparent hover:bg-zinc-50 dark:hover:bg-white/5 text-zinc-600 dark:text-zinc-400 border-transparent hover:border-zinc-200/50 dark:hover:border-zinc-800"
                                                        }`}
                                                >
                                                    <span className="flex-1">{s.label}</span>
                                                    {isSelected && (
                                                        <span className={`w-1.5 h-1.5 rounded-full ${s.id === 'new' ? 'bg-violet-500' : s.id === 'existing' ? 'bg-emerald-500' : 'bg-zinc-900 dark:bg-zinc-200'}`} />
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="space-y-2 pt-3 border-t border-zinc-100 dark:border-zinc-800">
                                    <h4 className="text-zinc-400 dark:text-zinc-600 dark:text-zinc-400   tracking-wider mb-2">
                                        {t('table.value') || "Revenue Tier"}
                                    </h4>
                                    <div className="grid grid-cols-1 gap-1">
                                        {[
                                            { id: "all", label: t('filters.allTiers') || "All Tiers" },
                                            { id: "high", label: t('filters.highValue') || "High Value (>$100)", activeColor: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 dark:bg-emerald-500/20 border-emerald-200/50 dark:border-emerald-500/30" },
                                            { id: "medium", label: t('filters.mediumValue') || "Medium Value ($20-$100)", activeColor: "bg-blue-500/10 text-blue-600 dark:text-blue-400 dark:bg-blue-500/20 border-blue-200/50 dark:border-blue-500/30" },
                                            { id: "low", label: t('filters.lowValue') || "Low Value (<$20)", activeColor: "bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 dark:bg-zinc-500/20 border-zinc-200/50 dark:border-zinc-800" }
                                        ].map((s) => {
                                            const isSelected = revenueTier === s.id;
                                            return (
                                                <button
                                                    key={s.id}
                                                    onClick={() => setRevenueTier(s.id)}
                                                    className={`flex items-center gap-2 px-3 py-2 rounded-lg  border text-left transition-all duration-200 ${isSelected
                                                        ? s.activeColor || "bg-zinc-900 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-950 border-zinc-900 dark:border-white "
                                                        : "bg-transparent hover:bg-zinc-50 dark:hover:bg-white/5 text-zinc-600 dark:text-zinc-400 border-transparent hover:border-zinc-200/50 dark:hover:border-zinc-800"
                                                        }`}
                                                >
                                                    <span className="flex-1">{s.label}</span>
                                                    {isSelected && (
                                                        <span className={`w-1.5 h-1.5 rounded-full ${s.id === 'high' ? 'bg-emerald-500' : s.id === 'medium' ? 'bg-blue-500' : s.id === 'low' ? 'bg-zinc-500' : 'bg-zinc-900 dark:bg-zinc-200'}`} />
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>

                            <FilterActions
                                onClear={() => {
                                    setCustomerType("all");
                                    setRevenueTier("all");
                                    setIsFilterOpen(false);
                                    setPageNumber(1);
                                }}
                                onApply={() => {
                                    setIsFilterOpen(false);
                                    setPageNumber(1);
                                }}
                                clearLabel={tc('actions.clear') || "Clear"}
                                applyLabel={tc('actions.filter') || "Apply"}
                            />
                        </FilterDropdown>
                    </div>
                </div>

                <PaginatedDataTable
                    columns={customerColumns}
                    data={paginatedData}
                    loading={isLoading}
                    tableState={tableState}
                    getKey={(c) => c.customer_id}
                    bt={resolveTableTranslation}
                    onRowClick={(c) => router.push(`/sales/customers/${c.whop_user_id || c.customer_id}`)}
                    pagination={{
                        pageSize,
                        setPageSize: (size) => { setPageSize(size); setPageNumber(1); },
                        pageNumber,
                        setPageNumber,
                        totalCount: sortedData.length
                    }}
                />
            </div>
        </div>
    );
}

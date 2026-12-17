"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { fetchAllCustomersSummary } from "../services/customers";
import { useDataTable, DataTable, ColumnDef } from "@/components/ui/data-table";
import { PaginatedDataTable } from "@/components/ui/data-table/PaginatedDataTable";
import { useRouter } from "@/i18n/routing";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { Skeleton } from "@/components/ui/Skeleton";
import { ProductCustomersSummary, CustomerSummary } from "@/features/products/types/products";

ChartJS.register(ArcElement, Tooltip, Legend);

export function DashboardCustomers({ timeframe, start, end }: { timeframe: string; start?: string; end?: string }) {
    const t = useTranslations('Dashboard');
    const router = useRouter();
    const searchParams = useSearchParams();
    const productType = searchParams.get("productType") || "all";

    const { data: summary, isLoading } = useQuery<ProductCustomersSummary>({
        queryKey: ['global-customers', timeframe, productType, start, end],
        queryFn: () => fetchAllCustomersSummary(timeframe, productType, start, end),
        staleTime: 60_000,
    });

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
                    <span className="text-zinc-900 dark:text-zinc-200">{c.name}</span>
                    <span className="text-xs text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">{c.email}</span>
                </div>
            )
        },
        {
            id: 'customer_id',
            label: 'customers.id',
            align: 'left',
            renderCell: (c) => (
                <span className="text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">
                    {c.customer_id}
                </span>
            )
        },
        {
            id: 'total',
            label: 'customers.totalRevenue',
            align: 'center',
            renderCell: (c) => (
                <span className="text-zinc-900 dark:text-zinc-200">
                    {/* customer.total is USD cents from customer-analytics.service.ts (usdTotal, I-3) */}
                    ${c.total.toLocaleString()}
                </span>
            )
        }
    ];

    const tableState = useDataTable({
        initialColumns: customerColumns.map(c => ({ id: c.id, label: c.label })),
        initialSort: { key: 'total', direction: 'desc' }
    });

    const [pageNumber, setPageNumber] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const paginatedCustomers = customers.slice((pageNumber - 1) * pageSize, pageNumber * pageSize);

    if (isLoading) return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Skeleton className="h-32 w-full rounded-xl" />
                <Skeleton className="h-32 w-full rounded-xl" />
            </div>
            <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
                <Skeleton className="xl:col-span-2 h-80 w-full rounded-xl" />
                <Skeleton className="xl:col-span-3 h-80 w-full rounded-xl" />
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

            <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">

                {/* Customer Split Chart */}
                <div className="xl:col-span-2 p-6 rounded-2xl border border-zinc-200 dark:border-white/10">
                    <h3 className=" text-zinc-900 dark:text-zinc-200 mb-8">{t('customers.split')}</h3>
                    <div className="h-64 flex justify-center relative">
                        <Doughnut data={doughnutData} options={{ plugins: { legend: { display: false } }, maintainAspectRatio: false }} />
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                            <span className="text-3xl  text-zinc-900 dark:text-zinc-200">{displayData.activeCustomers || 0}</span>
                            <span className="text-zinc-400  ">{t('customers.active')}</span>
                        </div>
                    </div>
                    <div className="mt-8 grid grid-cols-2 gap-4">
                        <div className="p-4 rounded-xl border border-zinc-200 dark:border-white/10">
                            <div className="flex items-center gap-2 mb-2">
                                <span className="w-2.5 h-2.5 rounded-full bg-[#a855f7]" />
                                <span className=" text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 ">{t('customers.new')}</span>
                            </div>
                            <div className="text-xl  dark:text-zinc-200">{(displayData.split?.newPercentage || 0).toFixed(1)}%</div>
                        </div>
                        <div className="p-4 rounded-xl border border-zinc-100 dark:border-zinc-800">
                            <div className="flex items-center gap-2 mb-2">
                                <span className="w-2.5 h-2.5 rounded-full bg-[#10b981]" />
                                <span className=" text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 ">{t('customers.existing')}</span>
                            </div>
                            <div className="text-xl  dark:text-zinc-200">{(displayData.split?.existingPercentage || 0).toFixed(1)}%</div>
                        </div>
                    </div>
                </div>
                {/* Top Customers List */}
                <div className="xl:col-span-3 p-6 rounded-2xl border border-zinc-200 dark:border-white/10">
                    <h3 className=" text-zinc-900 dark:text-zinc-200 mb-8">{t('customers.topOfTheMonth')}</h3>
                    <div className="space-y-4">
                        {(displayData.topCustomers || []).map((customer: CustomerSummary, index: number) => (
                            <div key={index} className="flex items-center p-4 rounded-xl border border-zinc-200 dark:border-white/10  hover:bg-white dark:hover:bg-white/5 transition-all duration-300 group cursor-pointer" onClick={() => router.push(`/sales/customers/${customer.whop_user_id || customer.customer_id}`)}>
                                <div className="relative w-12 h-12 flex-shrink-0 mr-4 group-hover:scale-110 transition-transform">
                                    <Image src={badges[index] || badges[2]} alt={`Rank ${index + 1}`} fill sizes="48px" className="object-contain" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between mb-0.5">
                                        <h4 className=" text-zinc-900 dark:text-zinc-200 truncate pr-4">{customer.name}</h4>
                                        <span className=" text-zinc-950 dark:text-zinc-200">${customer.total.toLocaleString()}</span>
                                    </div>
                                    <div className="text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 truncate">{customer.email}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>

            {/* All Customers Table */}
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <h3 className=" text-zinc-900 dark:text-zinc-200">{t('customers.listTitle')}</h3>
                </div>
                <PaginatedDataTable
                    columns={customerColumns}
                    data={paginatedCustomers}
                    loading={isLoading}
                    tableState={tableState}
                    getKey={(c) => c.customer_id}
                    bt={t}
                    onRowClick={(c) => router.push(`/sales/customers/${c.whop_user_id || c.customer_id}`)}
                    pagination={{
                        pageNumber,
                        setPageNumber,
                        pageSize,
                        setPageSize,
                        totalCount: customers.length,
                    }}
                />
            </div>
        </div>
    );
}

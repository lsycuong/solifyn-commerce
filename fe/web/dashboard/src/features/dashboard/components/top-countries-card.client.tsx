"use client";

import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { fetchAllCustomersSummary } from "../services/customers";
import { Country } from "country-state-city";
import { Skeleton } from "@/components/ui/Skeleton";

const DEFAULT_COUNTRIES = [
    { code: "US", total: 0 },
    { code: "VN", total: 0 },
    { code: "GB", total: 0 },
    { code: "JP", total: 0 },
    { code: "DE", total: 0 }
];

export function TopCountriesCard({ timeframe }: { timeframe: string }) {
    const t = useTranslations('Dashboard');
    const { data: summary, isLoading } = useQuery({
        queryKey: ['global-customers', timeframe],
        queryFn: () => fetchAllCustomersSummary(timeframe),
        staleTime: 60_000,
    });

    const displayData = (summary as any)?.body || summary;
    const rawCountries = displayData?.topCountries || [];

    let topCountries = [...rawCountries];
    if (topCountries.length < 5) {
        const existingCodes = new Set(topCountries.map((c: any) => c.code.toUpperCase()));
        for (const defCountry of DEFAULT_COUNTRIES) {
            if (topCountries.length >= 5) break;
            if (!existingCodes.has(defCountry.code.toUpperCase())) {
                topCountries.push(defCountry);
            }
        }
        if (topCountries.length < 5) {
            for (const defCountry of DEFAULT_COUNTRIES) {
                if (topCountries.length >= 5) break;
                topCountries.push(defCountry);
            }
        }
    }
    topCountries = topCountries.slice(0, 5);

    if (isLoading) {
        return <Skeleton className="h-80 w-full rounded-2xl" />;
    }

    return (
        <div className="p-5 rounded-xl border border-zinc-200 dark:border-white/10 flex flex-col h-full">
            <h3 className=" text-zinc-900 dark:text-zinc-200 mb-4">{t('customers.topCountries') || "Top Countries"}</h3>
            <div className="space-y-4 flex-1">
                {topCountries.map((country: any, index: number) => {
                    const countryInfo = Country.getCountryByCode(country.code);
                    return (
                        <div key={index} className="flex items-center p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-white dark:hover:bg-white/5 transition-all duration-300">
                            <div className="relative w-10 h-7 flex-shrink-0 mr-4 rounded overflow-hidden  border border-zinc-200 dark:border-white/10">
                                <img
                                    src={`https://flagcdn.com/${country.code.toLowerCase()}.svg`}
                                    alt={country.code}
                                    className="object-cover w-full h-full"
                                />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                    <h4 className=" text-zinc-900 dark:text-zinc-200 truncate pr-4">{countryInfo?.name || country.code}</h4>
                                    {/* country.total is USD cents from customer-analytics.service.ts (usdTotal, I-3) */}
                                    <span className=" text-zinc-950 dark:text-zinc-200">${country.total.toLocaleString()}</span>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

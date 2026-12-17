"use client";

import { useState } from "react";
import { LayoutGrid, Repeat, CreditCard } from "lucide-react";
import { useTranslations } from "next-intl";
import { useDataTable, DataTableViewOptions } from "@/components/ui/data-table";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterDropdown, FilterActions } from "@/components/ui/FilterDropdown";
import LiveModeGuard from "@/components/auth/LiveModeGuard";
import GlobalSubscriptions from "./global-subscriptions.client";

const SUBSCRIPTION_COLUMNS_CONFIG = [
    { id: 'id', label: 'table.id', align: 'left' as const },
    { id: 'name', label: 'table.name', align: 'left' as const },
    { id: 'email', label: 'table.email', align: 'left' as const },
    { id: 'product', label: 'table.product', align: 'left' as const },
    { id: 'price', label: 'table.price', align: 'left' as const },
    { id: 'type', label: 'table.type', align: 'left' as const },
    { id: 'status', label: 'table.status', align: 'center' as const },
    { id: 'billing_type', label: 'table.billing', align: 'left' as const },
    { id: 'expiration', label: 'table.expiration', align: 'left' as const },
    { id: 'date', label: 'table.date', align: 'left' as const },
    { id: 'actions', label: 'table.actions', align: 'right' as const },
];

export function SubscriptionsListClient({ locale }: { locale: string }) {
    const t = useTranslations('Customers');

    // States
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [billingTypeFilter, setBillingTypeFilter] = useState("all");
    const [isEditColumnsOpen, setIsEditColumnsOpen] = useState(false);

    const tableState = useDataTable({
        initialColumns: SUBSCRIPTION_COLUMNS_CONFIG,
    });

    return (
        <LiveModeGuard>
            <div className="space-y-8 pb-20 pt-4">
                <div className="space-y-6">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-xl text-black dark:text-zinc-200 tracking-tight">{t('membership.title')}</h1>
                        </div>
                    </div>

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-3">
                            <SearchInput
                                placeholder={t('searchPlaceholder')}
                                value={search}
                                onChange={setSearch}
                            />

                        </div>

                        <div className="flex flex-wrap items-center gap-3">

                            <SubscriptionFilters
                                statusFilter={statusFilter}
                                setStatusFilter={setStatusFilter}
                                billingTypeFilter={billingTypeFilter}
                                setBillingTypeFilter={setBillingTypeFilter}
                                t={t}
                            />

                            <DataTableViewOptions
                                columns={SUBSCRIPTION_COLUMNS_CONFIG}
                                visibleColumns={tableState.visibleColumns}
                                onToggleVisibility={tableState.toggleVisibility}
                                isOpen={isEditColumnsOpen}
                                onToggleOpen={() => setIsEditColumnsOpen(!isEditColumnsOpen)}
                                onClose={() => setIsEditColumnsOpen(false)}
                                bt={t}
                            />
                        </div>
                    </div>
                </div>

                <GlobalSubscriptions
                    searchQuery={search}
                    statusFilter={statusFilter}
                    billingTypeFilter={billingTypeFilter}
                    tableState={tableState}
                />
            </div>
        </LiveModeGuard>
    );
}

function SubscriptionFilters({ statusFilter, setStatusFilter, billingTypeFilter, setBillingTypeFilter, t }: any) {
    const [isOpen, setIsOpen] = useState(false);
    const [internalStatus, setInternalStatus] = useState(statusFilter);
    const [internalBilling, setInternalBilling] = useState(billingTypeFilter);

    return (
        <FilterDropdown
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            onToggle={() => setIsOpen(!isOpen)}
            hasActiveFilters={statusFilter !== "all" || billingTypeFilter !== "all"}
            label={t('actions.filters')}
            width="w-[380px]"
        >
            <div className="w-full max-h-[320px] overflow-y-auto pr-1">
                <div className="space-y-5">
                    <div>
                        <div className="flex items-center gap-2 mb-3">
                            <div className="p-1 bg-zinc-100 dark:bg-zinc-200/5 rounded text-zinc-600 dark:text-zinc-300">
                                <LayoutGrid className="w-3 h-3" />
                            </div>
                            <h4 className=" text-zinc-400 ">
                                {t('table.status')}
                            </h4>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                            {["all", "active", "trialing", "past_due", "canceled", "paused"].map((s) => {
                                const isActive = internalStatus === s;
                                return (
                                    <label
                                        key={s}
                                        className={`
                            flex items-center gap-2 cursor-pointer p-1.5 rounded-md border transition-all
                            ${isActive
                                                ? "bg-zinc-950 border-zinc-950 text-zinc-200 dark:bg-zinc-200 dark:border-zinc-200 dark:text-black "
                                                : "bg-transparent border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-white/5"}
                          `}
                                    >
                                        <input
                                            type="radio"
                                            name="subscription_status_global"
                                            checked={isActive}
                                            onChange={() => setInternalStatus(s)}
                                            className="hidden"
                                        />
                                        <span className=" truncate">
                                            {s === 'all' ? t('membership.allStatuses') : (t(`status.${s}`) || s)}
                                        </span>
                                    </label>
                                );
                            })}
                        </div>
                    </div>

                    <div className="h-px bg-zinc-100 dark:bg-zinc-200/5" />

                    <div>
                        <div className="flex items-center gap-2 mb-3">
                            <div className="p-1 bg-zinc-100 dark:bg-zinc-200/5 rounded text-zinc-600 dark:text-zinc-300">
                                <Repeat className="w-3 h-3" />
                            </div>
                            <h4 className=" text-zinc-400 ">
                                {t('table.billing')}
                            </h4>
                        </div>
                        <div className="space-y-1.5">
                            {[
                                { id: 'all', label: t('membership.allTypes'), icon: LayoutGrid },
                                { id: 'recurring', label: t('membership.recurring'), icon: Repeat },
                                { id: 'one_time', label: t('membership.oneTime'), icon: CreditCard }
                            ].map((b) => {
                                const isActive = internalBilling === b.id;
                                return (
                                    <label
                                        key={b.id}
                                        className={`
                            flex items-center justify-between cursor-pointer p-1.5 rounded-md border transition-all
                            ${isActive
                                                ? "bg-zinc-950 border-zinc-950 text-zinc-200 dark:bg-zinc-200 dark:border-zinc-200 dark:text-black "
                                                : "bg-transparent border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-white/5"}
                          `}
                                    >
                                        <div className="flex items-center gap-2">
                                            <b.icon className={`w-3 h-3 ${isActive ? "opacity-100" : "opacity-50"}`} />
                                            <span className="">{b.label}</span>
                                        </div>
                                        <input
                                            type="radio"
                                            name="billing_type_filter_global_sub"
                                            checked={isActive}
                                            onChange={() => setInternalBilling(b.id)}
                                            className="hidden"
                                        />
                                        {isActive && <div className="w-1 h-1 rounded-full bg-white dark:bg-black" />}
                                    </label>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>

            <FilterActions
                onClear={() => {
                    setInternalStatus("all");
                    setInternalBilling("all");
                    setStatusFilter("all");
                    setBillingTypeFilter("all");
                    setIsOpen(false);
                }}
                onApply={() => {
                    setStatusFilter(internalStatus);
                    setBillingTypeFilter(internalBilling);
                    setIsOpen(false);
                }}
                clearLabel={t('actions.clear')}
                applyLabel={t('actions.filter')}
            />
        </FilterDropdown>
    );
}

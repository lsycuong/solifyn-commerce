"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useCallback } from "react";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterDropdown } from "@/components/ui/FilterDropdown";
import { DateRangePicker } from "@/components/ui/DateRangePicker";
import { DataTableViewOptions } from "@/components/ui/data-table";
import { ReportModal } from "@/components/ui/ReportModal";
import { BuildReportButton } from "@/components/ui/BuildReportButton";
import { Select } from "@/components/ui/Select";
import { FileDown, BookOpen, Coins } from "lucide-react";
import { useTranslations } from "next-intl";
import { AnimatePresence } from "framer-motion";
import { apiFetch } from "@/lib/api";
import { useBalancesTableContext } from "./BalancesTableContext";

const EVENT_TYPES = [
  'all', 'payment', 'refund', 'refund_reversal', 'dispute', 'dispute_reversal',
  'tax', 'tax_reversal', 'payment_fees', 'refund_fees', 'refund_fees_reversal',
  'dispute_fees', 'payout', 'payout_fees', 'payout_reversal', 'payout_fees_reversal',
];

const POPULAR_CURRENCIES = [
  'all', 'USD', 'EUR', 'GBP', 'VND', 'JPY', 'AUD', 'CAD', 'CHF', 'CNY',
  'INR', 'KRW', 'SGD', 'HKD', 'THB', 'MYR', 'PHP', 'IDR', 'BRL', 'MXN'
];

export function BalancesFilters() {
  const t = useTranslations('Payments');
  const bt = useTranslations('Balances');
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { tableState, columnsConfig } = useBalancesTableContext();

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isEditColumnsOpen, setIsEditColumnsOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportFilters, setReportFilters] = useState({
    eventType: 'all',
    currency: 'all'
  });

  const search = searchParams.get('search') || '';
  const eventType = searchParams.get('eventType') || 'all';
  const currency = searchParams.get('currency') || 'all';
  const from = searchParams.get('from') || '';
  const to = searchParams.get('to') || '';

  const createQueryString = useCallback(
    (params: Record<string, string | null>) => {
      const newSearchParams = new URLSearchParams(searchParams.toString());
      Object.entries(params).forEach(([key, value]) => {
        if (value === null || value === 'all' || value === '') {
          newSearchParams.delete(key);
        } else {
          newSearchParams.set(key, value);
        }
      });
      // Always reset page on filter change
      newSearchParams.delete('page');
      return newSearchParams.toString();
    },
    [searchParams]
  );

  const handleUpdate = (updates: Record<string, string | null>) => {
    router.push(`${pathname}?${createQueryString(updates)}`, { scroll: false });
  };

  const formatEventType = (type: string) => {
    if (type === 'payout' || type === 'withdrawal') return 'Withdrawal';
    return type.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  };

  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div>
        <h1 className="text-xl  text-black dark:text-zinc-200 tracking-tight">{bt('title')}</h1>
        <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400  tracking-tight">{bt('subtitle')}</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <SearchInput
          placeholder={bt('filters.search')}
          value={search}
          onChange={(val) => handleUpdate({ search: val })}
        />

        <FilterDropdown
          isOpen={isFilterOpen}
          onToggle={() => setIsFilterOpen(!isFilterOpen)}
          onClose={() => setIsFilterOpen(false)}
          label={t('actions.filters')}
          hasActiveFilters={eventType !== 'all' || currency !== 'all'}
          width="w-80"
        >
          <div className="space-y-5">
            {/* Event Type Filter */}
            <div className="space-y-3">
              <h4 className=" text-zinc-400 tracking-widest">{bt('filters.eventType')}</h4>
              <div className="max-h-40 overflow-y-auto space-y-1.5 custom-scrollbar pr-1">
                {EVENT_TYPES.map(s => (
                  <label key={s} className="flex items-center gap-3 cursor-pointer group py-0.5">
                    <input
                      type="radio"
                      name="eventType"
                      checked={eventType === s}
                      onChange={() => handleUpdate({ eventType: s })}
                      className="peer hidden"
                    />
                    <div className="w-4 h-4 rounded-full border-2 border-zinc-200 dark:border-white/10 peer-checked:border-zinc-900 dark:peer-checked:border-white flex items-center justify-center transition-all shrink-0">
                      <div className="w-1.5 h-1.5 rounded-full bg-zinc-900 dark:bg-zinc-200 scale-0 peer-checked:scale-100 transition-all" />
                    </div>
                    <span className=" text-zinc-600 dark:text-zinc-300 group-hover:text-black dark:group-hover:text-zinc-200 capitalize">{s === 'all' ? bt('filters.all') : formatEventType(s)}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Currency Filter */}
            <div className="space-y-3 border-t border-zinc-100 dark:border-zinc-800 pt-4">
              <h4 className=" text-zinc-400 tracking-widest">{bt('filters.currency')}</h4>
              <div className="max-h-40 overflow-y-auto space-y-1.5 custom-scrollbar pr-1">
                {POPULAR_CURRENCIES.map(c => (
                  <label key={c} className="flex items-center gap-3 cursor-pointer group py-0.5">
                    <input
                      type="radio"
                      name="currency"
                      checked={currency === c}
                      onChange={() => handleUpdate({ currency: c })}
                      className="peer hidden"
                    />
                    <div className="w-4 h-4 rounded-full border-2 border-zinc-200 dark:border-white/10 peer-checked:border-zinc-900 dark:peer-checked:border-white flex items-center justify-center transition-all shrink-0">
                      <div className="w-1.5 h-1.5 rounded-full bg-zinc-900 dark:bg-zinc-200 scale-0 peer-checked:scale-100 transition-all" />
                    </div>
                    <span className=" text-zinc-600 dark:text-zinc-300 group-hover:text-black dark:group-hover:text-zinc-200">{c === 'all' ? bt('filters.all') : c}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Clear Filters */}
            {(eventType !== 'all' || currency !== 'all') && (
              <button
                onClick={() => {
                  handleUpdate({ eventType: 'all', currency: 'all' });
                  setIsFilterOpen(false);
                }}
                className="w-full py-2  text-zinc-400 hover:text-black dark:hover:text-zinc-200 tracking-widest transition-colors"
              >
                {t('actions.clear')}
              </button>
            )}
          </div>
        </FilterDropdown>

        <DateRangePicker
          startDate={from}
          endDate={to}
          onApply={(start, end) => handleUpdate({ from: start, to: end })}
          onClear={() => handleUpdate({ from: null, to: null })}
          t={t}
          className="flex-1 lg:flex-none"
        />

        <DataTableViewOptions
          columns={columnsConfig}
          visibleColumns={tableState.visibleColumns}
          onToggleVisibility={tableState.toggleVisibility}
          isOpen={isEditColumnsOpen}
          onToggleOpen={() => setIsEditColumnsOpen(!isEditColumnsOpen)}
          onClose={() => setIsEditColumnsOpen(false)}
          bt={bt}
        />

        <BuildReportButton
          onClick={() => setIsReportModalOpen(true)}
          label={t('actions.buildReport')}
        />
      </div>

      <AnimatePresence>
        {isReportModalOpen && (
          <ReportModal
            title={bt('reports.title')}
            subtitle={bt('reports.subtitle')}
            onClose={() => setIsReportModalOpen(false)}
            t={t}
            onDownload={async (start, end) => {
              const params = new URLSearchParams();
              if (start) params.append("createdAtGte", new Date(start).toISOString());
              if (end) {
                const e = new Date(end);
                e.setHours(23, 59, 59, 999);
                params.append("createdAtLte", e.toISOString());
              }

              if (reportFilters.eventType !== 'all') params.append("eventType", reportFilters.eventType);
              if (reportFilters.currency !== 'all') params.append("currency", reportFilters.currency);

              const res = await apiFetch(`/balances/report?${params.toString()}`, {
                method: 'GET',
                responseType: 'text'
              });

              const blob = new Blob([res as any], { type: 'text/csv' });
              const url = window.URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url;
              link.setAttribute('download', `balance_report_${new Date().getTime()}.csv`);
              document.body.appendChild(link);
              link.click();
              link.remove();
            }}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-4">
                <div className="flex items-center gap-3 mb-2">

                  <label className="text-zinc-400 ">{bt('filters.eventType')}</label>
                </div>
                <Select
                  value={reportFilters.eventType}
                  onChange={(val) => setReportFilters({ ...reportFilters, eventType: val })}
                  options={EVENT_TYPES.map(et => ({
                    value: et,
                    label: et === 'all' ? 'All Types' : formatEventType(et)
                  }))}
                />
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3 mb-2">

                  <label className="text-zinc-400 ">{bt('filters.currency')}</label>
                </div>
                <Select
                  value={reportFilters.currency}
                  onChange={(val) => setReportFilters({ ...reportFilters, currency: val })}
                  options={POPULAR_CURRENCIES.map(c => ({
                    value: c,
                    label: c === 'all' ? 'All Currencies' : c
                  }))}
                />
              </div>
            </div>
          </ReportModal>
        )}
      </AnimatePresence>
    </div>
  );
}

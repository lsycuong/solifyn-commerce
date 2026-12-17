"use client";

import { FilterDropdown } from "@/components/ui/FilterDropdown";
import { SearchInput } from "@/components/ui/SearchInput";
import { Select } from "@/components/ui/Select";
import { useTranslations } from "next-intl";

interface DiscountFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  filterStatus: string;
  onStatusChange: (value: string) => void;
  filterType: string;
  onTypeChange: (value: string) => void;
  isFilterOpen: boolean;
  setIsFilterOpen: (value: boolean) => void;
  align?: 'left' | 'right';
}

export function DiscountFilters({
  searchQuery,
  onSearchChange,
  filterStatus,
  onStatusChange,
  filterType,
  onTypeChange,
  isFilterOpen,
  setIsFilterOpen,
  align = 'right'
}: DiscountFiltersProps) {
  const t = useTranslations('Discounts');

  return (
    <div className="flex items-center justify-start">
      <FilterDropdown
        isOpen={isFilterOpen}
        onToggle={() => setIsFilterOpen(!isFilterOpen)}
        onClose={() => setIsFilterOpen(false)}
        label={t('filters.label') || "Filters"}
        hasActiveFilters={filterStatus !== "all" || filterType !== "all" || searchQuery !== ""}
        width="w-80"
        align={align}
      >
        <div className="space-y-4">
          {/* Search Input Integrated Inside */}
          <div>
            <p className=" text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 mb-2">{t('filters.search')}</p>
            <SearchInput
              placeholder={t('searchPlaceholder') || "Code or name..."}
              value={searchQuery}
              onChange={onSearchChange}
              className="w-full"
            />
          </div>

          <div className="grid grid-cols-1 gap-4">
            {/* Type Filter */}
            <div>
              <p className=" text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 mb-2">{t('filters.type')}</p>
              <Select
                value={filterType}
                onChange={onTypeChange}
                options={[
                  { label: t('filters.allTypes'), value: "all" },
                  { label: t('types.percentage'), value: "percentage" },
                  { label: t('types.flat'), value: "fixed_amount" },
                ]}
              />
            </div>

            {/* Status Filter */}
            <div>
              <p className=" text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 mb-2">{t('filters.status')}</p>
              <Select
                value={filterStatus}
                onChange={onStatusChange}
                options={[
                  { label: t('filters.allStatus'), value: "all" },
                  { label: t('status.active'), value: "active" },
                  { label: t('status.expired'), value: "expired" },
                ]}
              />
            </div>
          </div>
        </div>
      </FilterDropdown>
    </div>
  );
}

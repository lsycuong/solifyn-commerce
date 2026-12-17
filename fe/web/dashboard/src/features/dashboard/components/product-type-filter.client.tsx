"use client";

import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { FilterDropdown } from "@/components/ui/FilterDropdown";
import { useState, useCallback } from "react";
import { Layers } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function ProductTypeFilter() {
  const t = useTranslations('Dashboard');
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isOpen, setIsOpen] = useState(false);

  const selectedProductType = searchParams.get("productType") || "all";

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set(name, value);
      return params.toString();
    },
    [searchParams]
  );

  const setProductType = (type: string) => {
    router.push(pathname + "?" + createQueryString("productType", type), { scroll: false });
    setIsOpen(false);
  };

  const getDropdownLabel = () => {
    if (selectedProductType === "subscription") return t('filters.subscription');
    if (selectedProductType === "one_time") return t('filters.oneTime');
    return t('filters.productTypes');
  };

  const options = [
    { value: "all", label: t('filters.productTypes') },
    { value: "subscription", label: t('filters.subscription') },
    { value: "one_time", label: t('filters.oneTime') },
  ];

  return (
    <div className="flex items-center gap-3">
      <FilterDropdown
        isOpen={isOpen}
        onToggle={() => setIsOpen(!isOpen)}
        onClose={() => setIsOpen(false)}
        label={getDropdownLabel()}
        hasActiveFilters={selectedProductType !== "all"}
        icon={<Layers className="w-4 h-4" />}
        width="w-56"
        align="left"
      >
        <div className="space-y-1">
          {options.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setProductType(opt.value)}
              className={cn(
                "w-full text-left px-3 py-2 rounded-lg transition-all outline-none",
                selectedProductType === opt.value
                  ? "bg-zinc-100 dark:bg-zinc-200/10 text-zinc-900 dark:text-zinc-200"
                  : "text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-white/5"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </FilterDropdown>
    </div>
  );
}

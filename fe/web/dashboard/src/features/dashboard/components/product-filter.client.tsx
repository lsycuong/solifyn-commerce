"use client";

import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { FilterDropdown } from "@/components/ui/FilterDropdown";
import { useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { Package } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function ProductFilter() {
  const t = useTranslations('Dashboard');
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const selectedProductId = searchParams.get("productId") || "all";

  const { data: response } = useQuery<any>({
    queryKey: ['products'],
    queryFn: () => apiFetch("/products"),
  });

  const products = response?.items || response || [];

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set(name, value);
      return params.toString();
    },
    [searchParams]
  );

  const setProductId = (id: string) => {
    router.push(pathname + "?" + createQueryString("productId", id), { scroll: false });
    setIsFilterOpen(false);
  };

  const selectedProduct = products.find((p: any) => (p.whopId || p.id) === selectedProductId);
  const dropdownLabel = selectedProduct ? selectedProduct.name : t('filters.products');

  return (
    <div className="flex items-center gap-3">
      <FilterDropdown
        isOpen={isFilterOpen}
        onToggle={() => setIsFilterOpen(!isFilterOpen)}
        onClose={() => setIsFilterOpen(false)}
        label={dropdownLabel}
        hasActiveFilters={selectedProductId !== "all"}
        icon={<Package className="w-4 h-4" />}
        width="w-64"
        align="left"
      >
        <div className="space-y-1 max-h-60 overflow-y-auto">
          <button
            onClick={() => setProductId("all")}
            className={cn(
              "w-full text-left px-3 py-2 rounded-lg transition-all outline-none",
              selectedProductId === "all"
                ? "bg-zinc-100 dark:bg-zinc-200/10 text-zinc-900 dark:text-zinc-200"
                : "text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-white/5"
            )}
          >
            {t('filters.products')}
          </button>
          {products.map((p: any) => {
            const val = p.whopId || p.id;
            return (
              <button
                key={p.id}
                onClick={() => setProductId(val)}
                className={cn(
                  "w-full text-left px-3 py-2 rounded-lg transition-all outline-none",
                  selectedProductId === val
                    ? "bg-zinc-100 dark:bg-zinc-200/10 text-zinc-900 dark:text-zinc-200"
                    : "text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-white/5"
                )}
              >
                {p.name}
              </button>
            );
          })}
        </div>
      </FilterDropdown>
    </div>
  );
}

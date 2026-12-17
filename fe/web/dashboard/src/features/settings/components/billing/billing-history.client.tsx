"use client";

import { useState } from "react";
import { CreditCard, Calendar } from "lucide-react";
import { useDataTable, PaginatedDataTable, ColumnDef } from "@/components/ui/data-table";
import { FilterDropdown, FilterActions } from "@/components/ui/FilterDropdown";
import { DetailedDate } from "@/components/ui/DetailedDate";
import { useTranslations } from "next-intl";

export interface BillingHistoryItem {
  id: string;
  planName: string;
  paidAt: string;
  paymentMethod: string;
  amount: number;
  currency: string;
  status: string;
}

const STATUS_BADGE: Record<string, string> = {
  completed: "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700",
  succeeded: "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700",
  failed: "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800/40",
  pending: "bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800/40",
};

const COLUMNS_CONFIG = [
  { id: "date", label: "table.date", align: "left" as const },
  { id: "plan", label: "table.plan", align: "left" as const },
  { id: "method", label: "table.method", align: "left" as const, className: "hidden sm:table-cell" },
  { id: "amount", label: "table.amount", align: "right" as const },
  { id: "status", label: "table.status", align: "center" as const, className: "hidden md:table-cell" },
];

interface BillingHistoryProps {
  history: BillingHistoryItem[];
}

export default function BillingHistory({ history }: BillingHistoryProps) {
  const t = useTranslations("BillingSettings");
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [internalStatusFilter, setInternalStatusFilter] = useState("all");

  const STATUS_OPTIONS = [
    { id: "all", label: t("filter.all") },
    { id: "completed", label: t("filter.completed") },
    { id: "succeeded", label: t("filter.succeeded") },
    { id: "pending", label: t("filter.pending") },
    { id: "failed", label: t("filter.failed") },
  ];

  const tableState = useDataTable({
    initialColumns: COLUMNS_CONFIG,
    initialSort: { key: "date", direction: "desc" },
  });

  const filtered = statusFilter === "all"
    ? history
    : history.filter((i) => i.status.toLowerCase() === statusFilter);

  const totalCount = filtered.length;
  const paginated = filtered.slice((pageNumber - 1) * pageSize, pageNumber * pageSize);

  const columns: ColumnDef<BillingHistoryItem>[] = COLUMNS_CONFIG.map((col) => ({
    id: col.id,
    label: col.label,
    align: col.align,
    className: (col as any).className,
    renderCell: (item: BillingHistoryItem, _isPinned: boolean) => {
      if (col.id === "date") return <DetailedDate date={item.paidAt} />;
      if (col.id === "plan") return (
        <span className="font-medium text-zinc-900 dark:text-zinc-200">{item.planName}</span>
      );
      if (col.id === "method") return (
        <div className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">
          <CreditCard className="w-3.5 h-3.5" />
          <span className="capitalize text-[13px]">{item.paymentMethod || t("cardDefault")}</span>
        </div>
      );
      if (col.id === "amount") return (
        <span className="font-medium tabular-nums text-zinc-900 dark:text-zinc-200">
          {item.amount.toLocaleString("en-US", { style: "currency", currency: item.currency || "USD" })}
        </span>
      );
      if (col.id === "status") {
        const statusLower = item.status?.toLowerCase() || "pending";
        const badgeClass = STATUS_BADGE[statusLower] || STATUS_BADGE.pending;
        const translatedStatus = t(`filter.${statusLower}`, { defaultValue: item.status });
        return (
          <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border ${badgeClass}`}>
            {translatedStatus}
          </span>
        );
      }
      return null;
    },
  }));

  return (
    <div className="space-y-3">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">{t("invoiceHistory")}</h3>
        <FilterDropdown
          isOpen={isFilterOpen}
          onToggle={() => setIsFilterOpen(!isFilterOpen)}
          onClose={() => setIsFilterOpen(false)}
          label={t("filter.label")}
          hasActiveFilters={statusFilter !== "all"}
          width="w-56"
        >
          <div className="px-1 space-y-3">
            <p className="text-[11px] font-semibold  text-zinc-400">{t("filter.statusLabel")}</p>
            <div className="space-y-2">
              {STATUS_OPTIONS.map((s) => (
                <label key={s.id} className="flex items-center gap-2.5 cursor-pointer group">
                  <div className="relative flex items-center justify-center">
                    <input
                      type="radio"
                      name="billing_status"
                      checked={internalStatusFilter === s.id}
                      onChange={() => setInternalStatusFilter(s.id)}
                      className="peer hidden"
                    />
                    <div className="w-4 h-4 rounded-full border border-zinc-300 dark:border-zinc-600 peer-checked:border-zinc-900 dark:peer-checked:border-zinc-300 flex items-center justify-center transition-all">
                      <div className="w-1.5 h-1.5 rounded-full bg-zinc-900 dark:bg-zinc-200 scale-0 peer-checked:scale-100 transition-transform" />
                    </div>
                  </div>
                  <span className="text-[13px] text-zinc-600 dark:text-zinc-400">{s.label}</span>
                </label>
              ))}
            </div>
          </div>
          <FilterActions
            onClear={() => { setInternalStatusFilter("all"); setStatusFilter("all"); setIsFilterOpen(false); }}
            onApply={() => { setStatusFilter(internalStatusFilter); setPageNumber(1); setIsFilterOpen(false); }}
            clearLabel={t("filter.clear")}
            applyLabel={t("filter.apply")}
          />
        </FilterDropdown>
      </div>

      {/* DataTable */}
      <PaginatedDataTable
        data={paginated}
        columns={columns}
        tableState={tableState}
        loading={false}
        loadingText={t("loading")}
        emptyText={t("empty")}
        emptyIcon={<Calendar className="w-5 h-5" />}
        getKey={(item) => item.id}
        bt={t}
        pagination={{
          pageSize,
          setPageSize,
          pageNumber,
          setPageNumber,
          totalCount,
        }}
      />
    </div>
  );
}

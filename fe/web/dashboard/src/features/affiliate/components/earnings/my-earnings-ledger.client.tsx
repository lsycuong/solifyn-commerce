"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { HelpCircle, History } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { fetchEarningsLedger } from "../../services/affiliate";
import { EarningsLedgerEntry } from "../../types";
import { useDataTable, PaginatedDataTable, DataTableViewOptions, ColumnDef } from "@/components/ui/data-table";

interface MyEarningsLedgerProps {
  initialLedger: EarningsLedgerEntry[];
}

const INITIAL_COLUMNS_CONFIG = [
  { id: "date", label: "date", align: "left" as const },
  { id: "vendorStore", label: "vendorStore", align: "left" as const },
  { id: "whopOrderId", label: "whopOrderId", align: "left" as const },
  { id: "saleGross", label: "saleGross", align: "right" as const },
  { id: "commissionEarned", label: "commissionEarned", align: "right" as const },
  { id: "status", label: "status", align: "center" as const },
];

export function MyEarningsLedger({ initialLedger }: MyEarningsLedgerProps) {
  const t = useTranslations("Affiliate.earnings");

  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const tableState = useDataTable({
    initialColumns: INITIAL_COLUMNS_CONFIG,
    initialSort: { key: "date", direction: "desc" }
  });
  const [isEditColumnsOpen, setIsEditColumnsOpen] = useState(false);

  const { data: ledger = [] } = useQuery({
    queryKey: ["affiliate", "earnings-ledger"],
    queryFn: fetchEarningsLedger,
    initialData: initialLedger,
  });

  const sortedLedger = React.useMemo(() => {
    if (!tableState.sortConfig.key || !tableState.sortConfig.direction) return ledger;
    return [...ledger].sort((a, b) => {
      let aVal: any = "";
      let bVal: any = "";
      const key = tableState.sortConfig.key;

      if (key === "date") {
        aVal = new Date(a.createdAt).getTime();
        bVal = new Date(b.createdAt).getTime();
      } else if (key === "vendorStore") {
        aVal = a.business.title;
        bVal = b.business.title;
      } else if (key === "whopOrderId") {
        aVal = a.whopOrderId;
        bVal = b.whopOrderId;
      } else if (key === "saleGross") {
        aVal = Number(a.grossAmount);
        bVal = Number(b.grossAmount);
      } else if (key === "commissionEarned") {
        aVal = Number(a.commissionAmount);
        bVal = Number(b.commissionAmount);
      } else if (key === "status") {
        aVal = a.status;
        bVal = b.status;
      }

      if (aVal < bVal) return tableState.sortConfig.direction === "asc" ? -1 : 1;
      if (aVal > bVal) return tableState.sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
  }, [ledger, tableState.sortConfig]);

  const paginatedLedger = React.useMemo(() => {
    return sortedLedger.slice((pageNumber - 1) * pageSize, pageNumber * pageSize);
  }, [sortedLedger, pageNumber, pageSize]);

  const columns: ColumnDef<EarningsLedgerEntry>[] = [
    {
      id: "date",
      label: "date",
      align: "left",
      renderCell: (item) => (
        <span className="text-zinc-600 dark:text-zinc-400">
          {new Date(item.createdAt).toLocaleDateString()}
        </span>
      )
    },
    {
      id: "vendorStore",
      label: "vendorStore",
      align: "left",
      renderCell: (item) => (
        <span className="font-medium text-zinc-900 dark:text-zinc-200">
          {item.business.title}
        </span>
      )
    },
    {
      id: "whopOrderId",
      label: "whopOrderId",
      align: "left",
      renderCell: (item) => (
        <span className="font-mono text-zinc-400 select-all block">
          {item.whopOrderId.substring(0, 15)}...
        </span>
      )
    },
    {
      id: "saleGross",
      label: "saleGross",
      align: "right",
      renderCell: (item) => (
        <span className="text-zinc-600 dark:text-zinc-300">
          ${Number(item.grossAmount).toFixed(2)}
        </span>
      )
    },
    {
      id: "commissionEarned",
      label: "commissionEarned",
      align: "right",
      renderCell: (item) => (
        <span className="font-semibold text-zinc-900 dark:text-zinc-200">
          ${Number(item.commissionAmount).toFixed(2)}
        </span>
      )
    },
    {
      id: "status",
      label: "status",
      align: "center",
      renderCell: (item) => (
        <span className="inline-flex px-2 py-0.5 rounded-full border border-zinc-200 dark:border-white/10 text-[10px] font-medium leading-none text-zinc-600 dark:text-zinc-300 bg-zinc-50 dark:bg-zinc-900/50">
          {item.status}
        </span>
      )
    }
  ];

  return (
    <div className="p-6 rounded-xl border border-zinc-200 dark:border-white/10 space-y-4 ">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-200 flex items-center gap-2">
          <History className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
          {t("incomingLedger")}
        </h3>
        {ledger.length > 0 && (
          <DataTableViewOptions
            columns={INITIAL_COLUMNS_CONFIG}
            visibleColumns={tableState.visibleColumns}
            onToggleVisibility={tableState.toggleVisibility}
            isOpen={isEditColumnsOpen}
            onToggleOpen={() => setIsEditColumnsOpen(!isEditColumnsOpen)}
            onClose={() => setIsEditColumnsOpen(false)}
            bt={t}
            align="right"
          />
        )}
      </div>

      {ledger.length === 0 ? (
        <div className="text-center py-10 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
          <HelpCircle className="w-8 h-8 text-zinc-400 mx-auto mb-2.5" />
          <p className="text-xs text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 max-w-sm mx-auto">{t("noLedger")}</p>
        </div>
      ) : (
        <PaginatedDataTable
          data={paginatedLedger}
          columns={columns}
          tableState={tableState}
          emptyIcon={<History className="w-6 h-6" />}
          emptyText={t("noLedger")}
          getKey={(item) => item.id}
          bt={t}
          pagination={{
            pageSize,
            setPageSize,
            pageNumber,
            setPageNumber,
            totalCount: ledger.length
          }}
        />
      )}
    </div>
  );
}

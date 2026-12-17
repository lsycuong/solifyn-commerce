"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { History } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { fetchProgramLedger } from "../../services/affiliate";
import { ProgramLedgerEntry } from "../../types";
import { useDataTable, PaginatedDataTable, DataTableViewOptions, ColumnDef } from "@/components/ui/data-table";

interface ProgramLedgerProps {
  initialLedger: ProgramLedgerEntry[];
}

const INITIAL_COLUMNS_CONFIG = [
  { id: "date", label: "date", align: "left" as const },
  { id: "recruiterStore", label: "recruiterStore", align: "left" as const },
  { id: "whopOrderId", label: "whopOrderId", align: "left" as const },
  { id: "grossAmount", label: "grossAmount", align: "right" as const },
  { id: "commissionDebited", label: "commissionDebited", align: "right" as const },
  { id: "calculation", label: "calculation", align: "left" as const },
  { id: "status", label: "status", align: "center" as const },
];

export function ProgramLedger({ initialLedger }: ProgramLedgerProps) {
  const t = useTranslations("Affiliate.programs");

  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const tableState = useDataTable({
    initialColumns: INITIAL_COLUMNS_CONFIG,
    initialSort: { key: "date", direction: "desc" }
  });
  const [isEditColumnsOpen, setIsEditColumnsOpen] = useState(false);

  const { data: ledger = [] } = useQuery({
    queryKey: ["affiliate", "ledger"],
    queryFn: fetchProgramLedger,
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
      } else if (key === "recruiterStore") {
        aVal = a.affiliateBusiness.title;
        bVal = b.affiliateBusiness.title;
      } else if (key === "whopOrderId") {
        aVal = a.whopOrderId;
        bVal = b.whopOrderId;
      } else if (key === "grossAmount") {
        aVal = Number(a.grossAmount);
        bVal = Number(b.grossAmount);
      } else if (key === "commissionDebited") {
        aVal = Number(a.commissionAmount);
        bVal = Number(b.commissionAmount);
      } else if (key === "calculation") {
        aVal = a.calculationMode;
        bVal = b.calculationMode;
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

  const columns: ColumnDef<ProgramLedgerEntry>[] = [
    {
      id: "date",
      label: "date",
      align: "left",
      renderCell: (entry) => (
        <span className="text-zinc-600 dark:text-zinc-400">
          {new Date(entry.createdAt).toLocaleDateString()}
        </span>
      )
    },
    {
      id: "recruiterStore",
      label: "recruiterStore",
      align: "left",
      renderCell: (entry) => (
        <span className="font-medium text-zinc-900 dark:text-zinc-200 truncate max-w-[150px] block">
          {entry.affiliateBusiness.title}
        </span>
      )
    },
    {
      id: "whopOrderId",
      label: "whopOrderId",
      align: "left",
      renderCell: (entry) => (
        <span className="font-mono text-zinc-400 select-all block">
          {entry.whopOrderId.substring(0, 15)}...
        </span>
      )
    },
    {
      id: "grossAmount",
      label: "grossAmount",
      align: "right",
      renderCell: (entry) => (
        <span className="text-zinc-600 dark:text-zinc-400">
          ${Number(entry.grossAmount).toFixed(2)}
        </span>
      )
    },
    {
      id: "commissionDebited",
      label: "commissionDebited",
      align: "right",
      renderCell: (entry) => (
        <span className="font-semibold text-zinc-900 dark:text-zinc-200">
          -${Number(entry.commissionAmount).toFixed(2)}
        </span>
      )
    },
    {
      id: "calculation",
      label: "calculation",
      align: "left",
      renderCell: (entry) => (
        <span className="px-1.5 py-0.5 rounded border border-zinc-200/50 dark:border-zinc-800 font-mono text-[10px]">
          {entry.calculationMode}
        </span>
      )
    },
    {
      id: "status",
      label: "status",
      align: "center",
      renderCell: (entry) => (
        <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold border border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-300">
          {entry.status}
        </span>
      )
    }
  ];

  return (
    <div className="p-6 border border-zinc-200 dark:border-white/10 rounded-xl space-y-4 ">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-200">{t("ledger")}</h3>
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
        <div className="text-center py-12 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-600 dark:text-zinc-400">
          <History className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
          <p className="text-xs">{t("noLedgerDesc")}</p>
        </div>
      ) : (
        <PaginatedDataTable
          data={paginatedLedger}
          columns={columns}
          tableState={tableState}
          emptyIcon={<History className="w-6 h-6" />}
          emptyText={t("noLedgerDesc")}
          getKey={(entry) => entry.id}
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

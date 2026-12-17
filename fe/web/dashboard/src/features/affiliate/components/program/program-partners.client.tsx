"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Users, Check, X, Archive } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { fetchProgramConnections, approveConnection, rejectConnection, archiveConnection } from "../../services/affiliate";
import { ProgramConnection } from "../../types";
import { useDataTable, PaginatedDataTable, DataTableViewOptions, ColumnDef } from "@/components/ui/data-table";

interface ProgramPartnersProps {
  initialConnections: ProgramConnection[];
}

const INITIAL_COLUMNS_CONFIG = [
  { id: "promoterStore", label: "promoterStore", align: "left" as const },
  { id: "promoCode", label: "promoCode", align: "left" as const },
  { id: "clicks", label: "clicks", align: "center" as const },
  { id: "signups", label: "signups", align: "center" as const },
  { id: "totalReferredVolume", label: "totalReferredVolume", align: "right" as const },
  { id: "commissionsPaid", label: "commissionsPaid", align: "right" as const },
  { id: "status", label: "status", align: "center" as const },
  { id: "tableActions", label: "tableActions", align: "right" as const, hideMenu: true },
];

export function ProgramPartners({ initialConnections }: ProgramPartnersProps) {
  const queryClient = useQueryClient();
  const t = useTranslations("Affiliate.programs");
  const [isConfirmOpen, setIsConfirmOpen] = React.useState(false);
  const [partnerIdToArchive, setPartnerIdToArchive] = React.useState<string | null>(null);

  const [pageNumber, setPageNumber] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const tableState = useDataTable({
    initialColumns: INITIAL_COLUMNS_CONFIG,
    initialSort: { key: "promoterStore", direction: "asc" }
  });
  const [isEditColumnsOpen, setIsEditColumnsOpen] = React.useState(false);

  const { data: connections = [] } = useQuery({
    queryKey: ["affiliate", "connections"],
    queryFn: fetchProgramConnections,
    initialData: initialConnections,
  });

  const handleAction = async (id: string, actionFn: (id: string) => Promise<unknown>, successMsg: string) => {
    try {
      await actionFn(id);
      toast.success(successMsg);
      await queryClient.invalidateQueries({ queryKey: ["affiliate", "connections"] });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    }
  };

  const handleArchiveClick = (id: string) => {
    setPartnerIdToArchive(id);
    setIsConfirmOpen(true);
  };

  const handleConfirmArchive = async () => {
    if (!partnerIdToArchive) return;
    try {
      await handleAction(partnerIdToArchive, archiveConnection, t("archived"));
    } finally {
      setIsConfirmOpen(false);
      setPartnerIdToArchive(null);
    }
  };

  const sortedConnections = React.useMemo(() => {
    if (!tableState.sortConfig.key || !tableState.sortConfig.direction) return connections;
    return [...connections].sort((a, b) => {
      let aVal: any = "";
      let bVal: any = "";
      const key = tableState.sortConfig.key;

      if (key === "promoterStore") {
        aVal = a.storeName;
        bVal = b.storeName;
      } else if (key === "promoCode") {
        aVal = a.partnerCode || "";
        bVal = b.partnerCode || "";
      } else if (key === "clicks") {
        aVal = a.clicksCount || 0;
        bVal = b.clicksCount || 0;
      } else if (key === "signups") {
        aVal = a.signupsCount || 0;
        bVal = b.signupsCount || 0;
      } else if (key === "totalReferredVolume") {
        aVal = a.totalSalesAmount;
        bVal = b.totalSalesAmount;
      } else if (key === "commissionsPaid") {
        aVal = a.totalCommissionPaid;
        bVal = b.totalCommissionPaid;
      } else if (key === "status") {
        aVal = a.status;
        bVal = b.status;
      }

      if (aVal < bVal) return tableState.sortConfig.direction === "asc" ? -1 : 1;
      if (aVal > bVal) return tableState.sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
  }, [connections, tableState.sortConfig]);

  const paginatedConnections = React.useMemo(() => {
    return sortedConnections.slice((pageNumber - 1) * pageSize, pageNumber * pageSize);
  }, [sortedConnections, pageNumber, pageSize]);

  const columns: ColumnDef<ProgramConnection>[] = [
    {
      id: "promoterStore",
      label: "promoterStore",
      align: "left",
      renderCell: (conn) => (
        <div className="flex items-center gap-2">
          {conn.avatarUrl ? (
            <img src={conn.avatarUrl} alt={conn.storeName} className="w-7 h-7 rounded-md object-cover border border-zinc-200 dark:border-zinc-800" />
          ) : (
            <div className="w-7 h-7 rounded-md bg-transparent flex items-center justify-center border border-zinc-200 dark:border-zinc-800">
              <Users className="w-3.5 h-3.5 text-zinc-400" />
            </div>
          )}
          <span className="font-medium text-zinc-950 dark:text-zinc-200">{conn.storeName}</span>
        </div>
      )
    },
    {
      id: "promoCode",
      label: "promoCode",
      align: "left",
      renderCell: (conn) => (
        <span className="font-mono text-zinc-600 dark:text-zinc-400 px-1.5 py-0.5 rounded border border-zinc-200/50 dark:border-zinc-800">
          {conn.partnerCode || "N/A"}
        </span>
      )
    },
    {
      id: "clicks",
      label: "clicks",
      align: "center",
      renderCell: (conn) => (
        <span className="text-zinc-700 dark:text-zinc-300 font-medium">
          {conn.clicksCount || 0}
        </span>
      )
    },
    {
      id: "signups",
      label: "signups",
      align: "center",
      renderCell: (conn) => (
        <span className="text-zinc-700 dark:text-zinc-300 font-medium">
          {conn.signupsCount || 0}
        </span>
      )
    },
    {
      id: "totalReferredVolume",
      label: "totalReferredVolume",
      align: "right",
      renderCell: (conn) => (
        <span className="font-medium text-zinc-700 dark:text-zinc-300">
          ${conn.totalSalesAmount.toFixed(2)}
        </span>
      )
    },
    {
      id: "commissionsPaid",
      label: "commissionsPaid",
      align: "right",
      renderCell: (conn) => (
        <span className="font-semibold text-zinc-900 dark:text-zinc-200">
          ${conn.totalCommissionPaid.toFixed(2)}
        </span>
      )
    },
    {
      id: "status",
      label: "status",
      align: "center",
      renderCell: (conn) => (
        <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold border border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-300">
          {conn.status}
        </span>
      )
    },
    {
      id: "tableActions",
      label: "tableActions",
      align: "right",
      renderCell: (conn) => (
        <div className="flex justify-end gap-1.5">
          {conn.status === "PENDING_APPROVAL" && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleAction(conn.id, approveConnection, t("approved"));
                }}
                className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-200 rounded text-zinc-400 transition-all active:scale-95 border border-zinc-200 dark:border-zinc-800"
                title={t("approve")}
              >
                <Check className="w-4 h-4 text-emerald-600" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleAction(conn.id, rejectConnection, t("declined"));
                }}
                className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-200 rounded text-zinc-400 transition-all active:scale-95 border border-zinc-200 dark:border-zinc-800"
                title={t("decline")}
              >
                <X className="w-4 h-4 text-red-500" />
              </button>
            </>
          )}
          {conn.status === "ACTIVE" && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleArchiveClick(conn.id);
              }}
              className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-800 dark:hover:text-zinc-200 rounded text-zinc-400 transition-all active:scale-95 border border-zinc-200 dark:border-zinc-800"
              title={t("archivePartner")}
            >
              <Archive className="w-4 h-4" />
            </button>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="p-6 border border-zinc-200 dark:border-white/10 rounded-xl space-y-4 ">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-200">{t("partnersTitle")}</h3>
        {connections.length > 0 && (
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

      {connections.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-600 dark:text-zinc-400">
          <Users className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
          <p className="text-xs">{t("noPartners")}</p>
        </div>
      ) : (
        <PaginatedDataTable
          data={paginatedConnections}
          columns={columns}
          tableState={tableState}
          emptyIcon={<Users className="w-6 h-6" />}
          emptyText={t("noPartners")}
          getKey={(c) => c.id}
          bt={t}
          pagination={{
            pageSize,
            setPageSize,
            pageNumber,
            setPageNumber,
            totalCount: connections.length
          }}
        />
      )}

      <ConfirmModal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmArchive}
        title={t("archivePartnerTitle") || "Archive Partner?"}
        description={t("archiveConfirm")}
        isDestructive={true}
      />
    </div>
  );
}

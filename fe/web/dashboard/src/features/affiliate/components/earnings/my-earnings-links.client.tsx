"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Link2, HelpCircle, Store, Check, Copy } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { fetchEarningsConnections } from "../../services/affiliate";
import { EarningsConnection } from "../../types";
import { useDataTable, PaginatedDataTable, DataTableViewOptions, ColumnDef } from "@/components/ui/data-table";

interface MyEarningsLinksProps {
  initialConnections: EarningsConnection[];
}

const INITIAL_COLUMNS_CONFIG = [
  { id: "partnerStore", label: "partnerStore", align: "left" as const },
  { id: "commissionRate", label: "commissionRate", align: "left" as const },
  { id: "affiliatePromoLink", label: "affiliatePromoLink", align: "left" as const },
  { id: "clicks", label: "clicks", align: "center" as const },
  { id: "signups", label: "signups", align: "center" as const },
  { id: "commissionsGenerated", label: "commissionsGenerated", align: "right" as const },
  { id: "status", label: "status", align: "center" as const },
];

export function MyEarningsLinks({ initialConnections }: MyEarningsLinksProps) {
  const t = useTranslations("Affiliate.earnings");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const tableState = useDataTable({
    initialColumns: INITIAL_COLUMNS_CONFIG,
    initialSort: { key: "partnerStore", direction: "asc" }
  });
  const [isEditColumnsOpen, setIsEditColumnsOpen] = useState(false);

  const { data: connections = [] } = useQuery({
    queryKey: ["affiliate", "earnings-connections"],
    queryFn: fetchEarningsConnections,
    initialData: initialConnections,
  });

  const handleCopyLink = (link: string, id: string) => {
    let actualLink = link;
    try {
      const isLive = typeof window !== "undefined" ? (localStorage.getItem("solifyn_is_live") !== "false" && !document.cookie.includes("solifyn_is_live=false")) : true;
      const rawStoreUrl = isLive
        ? process.env.NEXT_PUBLIC_STORE_URL
        : (process.env.NEXT_PUBLIC_TEST_STORE_URL || process.env.NEXT_PUBLIC_STORE_URL);
      const storeUrl = (rawStoreUrl || "http://localhost:3002").replace(/\/$/, "");
      
      // Parse subdomain and affCode from backend link e.g. "subdomain.solifyn.com/?aff=code"
      const subdomain = link.split(".solifyn.com")[0] || "store";
      const affCode = link.split("?aff=")[1] || "affiliate";
      
      actualLink = `${storeUrl}/${subdomain}?aff=${affCode}`;
    } catch (err) {
      console.error("Failed to parse referral link:", err);
    }
    navigator.clipboard.writeText(actualLink);
    setCopiedId(id);
    toast.success(t("copySuccess"));
    setTimeout(() => setCopiedId(null), 2000);
  };

  const sortedConnections = React.useMemo(() => {
    if (!tableState.sortConfig.key || !tableState.sortConfig.direction) return connections;
    return [...connections].sort((a, b) => {
      let aVal: any = "";
      let bVal: any = "";
      const key = tableState.sortConfig.key;

      if (key === "partnerStore") {
        aVal = a.storeName;
        bVal = b.storeName;
      } else if (key === "commissionRate") {
        aVal = a.commissionRate;
        bVal = b.commissionRate;
      } else if (key === "affiliatePromoLink") {
        aVal = a.referralLink || "";
        bVal = b.referralLink || "";
      } else if (key === "clicks") {
        aVal = a.clicksCount || 0;
        bVal = b.clicksCount || 0;
      } else if (key === "signups") {
        aVal = a.signupsCount || 0;
        bVal = b.signupsCount || 0;
      } else if (key === "commissionsGenerated") {
        aVal = a.totalEarned;
        bVal = b.totalEarned;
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

  const columns: ColumnDef<EarningsConnection>[] = [
    {
      id: "partnerStore",
      label: "partnerStore",
      align: "left",
      renderCell: (item) => (
        <div className="flex items-center gap-2">
          <Store className="w-4.5 h-4.5 text-zinc-400" />
          <span className="font-semibold text-zinc-900 dark:text-zinc-200">{item.storeName}</span>
        </div>
      )
    },
    {
      id: "commissionRate",
      label: "commissionRate",
      align: "left",
      renderCell: (item) => (
        <span className="text-zinc-600 dark:text-zinc-300">
          {item.commissionRate}%
        </span>
      )
    },
    {
      id: "affiliatePromoLink",
      label: "affiliatePromoLink",
      align: "left",
      renderCell: (item) => (
        <div className="max-w-[260px]">
          {item.status === "ACTIVE" ? (
            <div className="flex items-center gap-2 p-1.5 border border-zinc-200 dark:border-white/10 rounded-lg bg-zinc-50 dark:bg-zinc-900/50">
              <span className="text-[11px] font-mono text-zinc-800 dark:text-zinc-200 select-all truncate flex-1">
                {item.referralLink}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleCopyLink(item.referralLink, item.id);
                }}
                className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-white/10 rounded-md transition-all shrink-0 active:scale-95 bg-white dark:bg-zinc-900"
                title={t("affiliatePromoLink")}
              >
                {copiedId === item.id ? (
                  <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Copy className="w-3 h-3 text-zinc-400" />
                )}
              </button>
            </div>
          ) : (
            <span className="text-[10px] text-zinc-400 italic">{t("linkAfterApproval")}</span>
          )}
        </div>
      )
    },
    {
      id: "clicks",
      label: "clicks",
      align: "center",
      renderCell: (item) => (
        <span className="text-zinc-700 dark:text-zinc-300 font-medium">
          {item.clicksCount || 0}
        </span>
      )
    },
    {
      id: "signups",
      label: "signups",
      align: "center",
      renderCell: (item) => (
        <span className="text-zinc-700 dark:text-zinc-300 font-medium">
          {item.signupsCount || 0}
        </span>
      )
    },
    {
      id: "commissionsGenerated",
      label: "commissionsGenerated",
      align: "right",
      renderCell: (item) => (
        <span className="font-semibold text-zinc-900 dark:text-zinc-200">
          ${item.totalEarned.toFixed(2)}
        </span>
      )
    },
    {
      id: "status",
      label: "status",
      align: "center",
      renderCell: (item) => (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full border border-zinc-200 dark:border-white/10 text-[10px] font-medium leading-none text-zinc-600 dark:text-zinc-300 bg-zinc-50 dark:bg-zinc-900/50">
          {item.status}
        </span>
      )
    }
  ];

  return (
    <div className="p-6 rounded-xl border border-zinc-200 dark:border-white/10 space-y-4 ">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-200 flex items-center gap-2">
          <Link2 className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
          {t("promotedLinks")}
        </h3>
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
        <div className="text-center py-12 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
          <HelpCircle className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
          <p className="text-xs text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">{t("noConnections")}</p>
        </div>
      ) : (
        <PaginatedDataTable
          data={paginatedConnections}
          columns={columns}
          tableState={tableState}
          emptyIcon={<Link2 className="w-6 h-6" />}
          emptyText={t("noConnections")}
          getKey={(item) => item.id}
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
    </div>
  );
}

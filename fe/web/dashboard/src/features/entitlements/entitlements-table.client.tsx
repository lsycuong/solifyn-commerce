"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Copy, Mail, RefreshCw, Ban } from "lucide-react";
import { useTranslations } from "next-intl";
import { DataTable, ColumnDef, DataTableState, PaginatedDataTable, DataTablePaginationProps } from "@/components/ui/data-table";
import { DetailedDate } from "@/components/ui/DetailedDate";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ICustomer } from "@/features/sales/types/customer";

export interface IEntitlementGrant {
  id: string;
  businessId: string;
  customerId: string;
  paymentId: string | null;
  productId: string;
  type: "GITHUB" | "DISCORD" | "FRAMER" | "LICENSE" | "DIGITAL";
  status: "pending" | "delivered" | "failed" | "revoked";
  oauthUrl: string | null;
  errorDetails: string | null;
  githubRepo: string | null;
  githubPermission: string | null;
  githubUsername: string | null;
  discordGuildId: string | null;
  discordRoleId: string | null;
  discordUsername: string | null;
  framerTemplateId?: string | null;
  framerRemixLink?: string | null;
  licenseKey?: string | null;
  digitalLink?: string | null;
  metadata?: any;
  createdAt: string;
  updatedAt: string;
  product?: {
    name: string;
  };
  customer?: ICustomer;
}

export const INITIAL_COLUMNS_CONFIG = [
  { id: "id", label: "table.id", className: "hidden lg:table-cell" },
  { id: "type", label: "table.type" },
  { id: "resource", label: "table.details", className: "hidden md:table-cell" },
  { id: "customer", label: "table.customer" },
  { id: "status", label: "table.status" },
  { id: "created_at", label: "table.created_at", className: "hidden sm:table-cell" },
  { id: "actions", label: "table.actions" },
];

interface EntitlementsTableProps {
  entitlements: IEntitlementGrant[];
  customers: ICustomer[];
  tableState: DataTableState;
  loading: boolean;
  onRetry: (id: string) => void;
  onRevoke: (id: string) => void;
  actionLoadingId: string | null;
  pagination?: DataTablePaginationProps;
}

export function EntitlementsTable({
  entitlements,
  customers,
  tableState,
  loading,
  onRetry,
  onRevoke,
  actionLoadingId,
  pagination,
}: EntitlementsTableProps) {
  const t = useTranslations("Licenses"); // Reuse key localizations if needed, or fallback

  const copyToClipboard = (text: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    navigator.clipboard.writeText(text);
  };

  const columns: ColumnDef<IEntitlementGrant>[] = useMemo(() => [
    {
      id: "id",
      label: "table.id",
      align: "left",
      className: "hidden lg:table-cell",
      renderCell: (grant) => (
        <div className="flex items-center gap-2 group/id">
          <span className="text-zinc-900 dark:text-zinc-200 truncate w-24 group-hover/id:w-auto transition-all text-xs font-mono">
            {grant.id}
          </span>
          <button
            onClick={(e) => copyToClipboard(grant.id, e)}
            className="p-1 opacity-0 group-hover/id:opacity-100 hover:bg-zinc-100 dark:hover:bg-white/10 rounded transition-all text-zinc-400"
          >
            <Copy className="w-3 h-3" />
          </button>
        </div>
      ),
    },
    {
      id: "type",
      label: "table.type",
      align: "left",
      renderCell: (grant) => (
        <div className="flex items-center gap-1.5">
          {grant.type === "GITHUB" && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700">
              <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
              </svg>
              GitHub
            </span>
          )}
          {grant.type === "DISCORD" && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs bg-blue-50 dark:bg-blue-905/10 text-blue-700 dark:text-blue-400 border border-blue-100 dark:border-blue-900/30">
              <svg className="w-3 h-3 fill-current" viewBox="0 0 127.14 96.36" xmlns="http://www.w3.org/2000/svg">
                <path d="M107.7,8.07A105.15,105.15,0,0,0,77.26,0a77.19,77.19,0,0,0-3.3,6.83A96.67,96.67,0,0,0,53.22,6.83,77.19,77.19,0,0,0,49.88,0,105.15,105.15,0,0,0,19.44,8.07C3.66,31.58-1.86,54.65,1,77.53A105.73,105.73,0,0,0,32,96.36a77.7,77.7,0,0,0,6.63-10.85,68.43,68.43,0,0,1-10.5-5c.88-.65,1.72-1.34,2.51-2a75.58,75.58,0,0,0,73,0c.8.69,1.63,1.38,2.51,2a68.43,68.43,0,0,1-10.5,5,77.7,77.7,0,0,0,6.63,10.85,105.73,105.73,0,0,0,31-18.83C129.87,50.12,123.77,27.27,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53S36.18,40.36,42.45,40.36,53.83,46,53.83,53,48.72,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.24,60,73.24,53S78.41,40.36,84.69,40.36,96.07,46,96.07,53,91,65.69,84.69,65.69Z" />
              </svg>
              Discord
            </span>
          )}
          {grant.type === "FRAMER" && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs bg-purple-50 dark:bg-purple-950/20 text-purple-700 dark:text-purple-400 border border-purple-100 dark:border-purple-900/30">
              Framer
            </span>
          )}
          {grant.type === "LICENSE" && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30">
              License
            </span>
          )}
          {grant.type === "DIGITAL" && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border border-amber-100 dark:border-amber-900/30">
              Digital File
            </span>
          )}
        </div>
      ),
    },
    {
      id: "resource",
      label: "table.details",
      align: "left",
      className: "hidden md:table-cell",
      renderCell: (grant) => {
        if (grant.type === "GITHUB") {
          return (
            <div className="space-y-0.5">
              <div className="text-zinc-950 dark:text-zinc-200 text-sm font-medium">
                {grant.githubRepo || "—"}
              </div>
              <div className="text-xs text-zinc-650 dark:text-zinc-400">
                User: {grant.githubUsername || "—"} ({grant.githubPermission || "pull"})
              </div>
            </div>
          );
        } else if (grant.type === "DISCORD") {
          return (
            <div className="space-y-0.5">
              <div className="text-zinc-950 dark:text-zinc-200 text-sm font-medium">
                Role: {grant.discordRoleId || "—"}
              </div>
              <div className="text-xs text-zinc-650 dark:text-zinc-400">
                User: {grant.discordUsername || "—"}
              </div>
            </div>
          );
        } else if (grant.type === "FRAMER") {
          return (
            <div className="space-y-0.5">
              <div className="text-zinc-950 dark:text-zinc-200 text-sm font-medium truncate max-w-[200px]" title={grant.framerRemixLink || ""}>
                Remix Link
              </div>
              <div className="text-xs text-zinc-650 dark:text-zinc-400">
                Template ID: {grant.framerTemplateId || "—"}
              </div>
            </div>
          );
        } else if (grant.type === "LICENSE") {
          return (
            <div className="space-y-0.5">
              <div className="text-zinc-950 dark:text-zinc-200 text-sm font-medium">
                License Key Provisioned
              </div>
            </div>
          );
        } else {
          const metadataObj = typeof grant.metadata === 'string' ? JSON.parse(grant.metadata) : grant.metadata;
          return (
            <div className="space-y-0.5">
              <div className="text-zinc-950 dark:text-zinc-200 text-sm font-medium truncate max-w-[200px]" title={metadataObj?.digitalLink || ""}>
                {metadataObj?.digitalLink || "Digital Download"}
              </div>
            </div>
          );
        }
      },
    },
    {
      id: "customer",
      label: "table.customer",
      align: "left",
      renderCell: (grant) => {
        const customer = grant.customer || customers.find((c) => c.id === grant.customerId);
        const displayEmail = customer?.email || "—";
        return (
          <div className="flex items-center gap-2 text-zinc-650 dark:text-zinc-300">
            <Mail className="w-3.5 h-3.5 shrink-0 text-zinc-400" />
            {customer ? (
              <Link
                href={`/sales/customers/${customer.id}`}
                onClick={(e) => e.stopPropagation()}
                className="truncate border-b border-dotted border-zinc-400 dark:border-zinc-650 hover:text-zinc-950 dark:hover:text-zinc-100 transition-colors"
                title={customer.name || displayEmail}
              >
                {displayEmail}
              </Link>
            ) : (
              <span className="truncate" title="—">
                {displayEmail}
              </span>
            )}
          </div>
        );
      },
    },
    {
      id: "status",
      label: "table.status",
      align: "center",
      renderCell: (grant) => (
        <div className="flex flex-col items-center gap-1">
          <StatusBadge status={grant.status.toLowerCase()} t={t} />
          {grant.errorDetails && (
            <span className="text-[10px] text-red-500 max-w-[120px] truncate block" title={grant.errorDetails}>
              {grant.errorDetails}
            </span>
          )}
        </div>
      ),
    },
    {
      id: "created_at",
      label: "table.created_at",
      align: "left",
      className: "hidden sm:table-cell",
      renderCell: (grant) => <DetailedDate date={grant.createdAt} />,
    },
    {
      id: "actions",
      label: "table.actions",
      align: "center",
      renderCell: (grant) => {
        const isActioning = actionLoadingId === grant.id;
        return (
          <div className="flex items-center justify-center gap-2" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => onRetry(grant.id)}
              disabled={isActioning}
              className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-zinc-655 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200 transition-all disabled:opacity-40"
              title="Retry Delivery"
            >
              <RefreshCw className={`w-4 h-4 ${isActioning ? "animate-spin" : ""}`} />
            </button>
            {grant.status.toLowerCase() !== "revoked" && (
              <button
                onClick={() => onRevoke(grant.id)}
                disabled={isActioning}
                className="p-1.5 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg text-zinc-400 hover:text-red-600 transition-all disabled:opacity-40"
                title="Revoke Entitlement"
              >
                <Ban className="w-4 h-4" />
              </button>
            )}
          </div>
        );
      },
    },
  ], [customers, onRetry, onRevoke, actionLoadingId, t]);

  if (pagination) {
    return (
      <PaginatedDataTable
        data={entitlements}
        columns={columns}
        tableState={tableState}
        loading={loading}
        loadingText={t("loading")}
        emptyText={t("empty") || "No entitlements found"}
        onRowClick={(g) => {}}
        getKey={(g) => g.id}
        bt={t}
        pagination={pagination}
      />
    );
  }

  return (
    <DataTable
      data={entitlements}
      columns={columns}
      tableState={tableState}
      loading={loading}
      loadingText={t("loading")}
      emptyText={t("empty") || "No entitlements found"}
      onRowClick={(g) => {}}
      getKey={(g) => g.id}
      bt={t}
    />
  );
}

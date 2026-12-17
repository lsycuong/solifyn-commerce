import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Edit, Trash2, Loader2, Link as LinkIcon, Info, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { useState, useMemo } from "react";
import { useTranslations } from "next-intl";
import { SalesService } from "@/features/sales/services/sales.service";
import { EntitlementsTable, INITIAL_COLUMNS_CONFIG } from "./entitlements-table.client";
import { useDataTable, DataTableViewOptions } from "@/components/ui/data-table";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterDropdown } from "@/components/ui/FilterDropdown";
import { StatusBadge } from "@/components/ui/StatusBadge";

interface EntitlementDetailsProps {
  selectedId: string;
  customers: any[];
  onEdit: (entitlement: any) => void;
  onDelete: (id: string) => void;
  onBack?: () => void;
}

export function EntitlementDetails({
  selectedId,
  customers,
  onEdit,
  onDelete,
  onBack,
}: EntitlementDetailsProps) {
  const t = useTranslations("Licenses");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isEditColumnsOpen, setIsEditColumnsOpen] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const tableState = useDataTable({
    initialColumns: INITIAL_COLUMNS_CONFIG,
    initialSort: { key: "created_at", direction: "desc" },
  });

  const queryClient = useQueryClient();
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const { data: entitlement, isLoading: isDetailsLoading } = useQuery({
    queryKey: ["sales", "entitlement-details", selectedId],
    queryFn: () => SalesService.getIndependentEntitlement(selectedId),
    enabled: !!selectedId,
  });

  const { data: grants = [], isLoading: isGrantsLoading } = useQuery({
    queryKey: ["sales", "entitlement-grants", selectedId],
    queryFn: () =>
      SalesService.getEntitlements(
        new URLSearchParams({ entitlementId: selectedId })
      ),
    enabled: !!selectedId,
  });

  // Filter grants client-side
  const filteredGrants = useMemo(() => {
    return grants.filter((g: any) => {
      const displayEmail = g.customer?.email || "";
      const displayName = g.customer?.name || "";

      const matchesSearch =
        !search ||
        g.id.toLowerCase().includes(search.toLowerCase()) ||
        displayEmail.toLowerCase().includes(search.toLowerCase()) ||
        displayName.toLowerCase().includes(search.toLowerCase()) ||
        (g.githubUsername && g.githubUsername.toLowerCase().includes(search.toLowerCase())) ||
        (g.githubRepo && g.githubRepo.toLowerCase().includes(search.toLowerCase())) ||
        (g.discordUsername && g.discordUsername.toLowerCase().includes(search.toLowerCase())) ||
        (g.licenseKey && g.licenseKey.toLowerCase().includes(search.toLowerCase()));

      const matchesStatus =
        statusFilter === "all" ||
        g.status.toUpperCase() === statusFilter.toUpperCase();

      return matchesSearch && matchesStatus;
    });
  }, [grants, search, statusFilter]);

  // Sort grants client-side
  const sortedGrants = useMemo(() => {
    return [...filteredGrants].sort((a: any, b: any) => {
      if (!tableState.sortConfig.key) return 0;
      const direction = tableState.sortConfig.direction === "asc" ? 1 : -1;

      let aVal = a[tableState.sortConfig.key];
      let bVal = b[tableState.sortConfig.key];

      if (tableState.sortConfig.key === "customer") {
        aVal = a.customer?.email || "";
        bVal = b.customer?.email || "";
      }

      if (aVal < bVal) return -1 * direction;
      if (aVal > bVal) return 1 * direction;
      return 0;
    });
  }, [filteredGrants, tableState.sortConfig]);

  // Paginate grants client-side
  const paginatedGrants = useMemo(() => {
    return sortedGrants.slice((pageNumber - 1) * pageSize, pageNumber * pageSize);
  }, [sortedGrants, pageNumber, pageSize]);

  const retryMutation = useMutation({
    mutationFn: async (id: string) => {
      setActionLoadingId(id);
      return SalesService.retryEntitlement(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["sales", "entitlement-grants", selectedId],
      });
      toast.success("Retry initiated successfully.");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to retry delivery.");
    },
    onSettled: () => setActionLoadingId(null),
  });

  const revokeMutation = useMutation({
    mutationFn: async (id: string) => {
      setActionLoadingId(id);
      return SalesService.revokeEntitlement(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["sales", "entitlement-grants", selectedId],
      });
      toast.success("Access revoked successfully.");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to revoke access.");
    },
    onSettled: () => setActionLoadingId(null),
  });

  if (isDetailsLoading) {
    return (
      <div className="flex-1 flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-zinc-400" />
      </div>
    );
  }

  if (!entitlement) return null;

  return (
    <div className="flex-1 h-full flex flex-col min-h-0 bg-white dark:bg-zinc-200/[0.01]">
      {/* Header */}
      <div className="px-4 md:px-6 py-2 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-1.5 md:hidden hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-lg text-zinc-500 hover:text-zinc-800 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div>
            <h2 className="text-base text-zinc-950 dark:text-zinc-200">
              {entitlement.name}
            </h2>
            <p className="text-xs text-zinc-450 dark:text-zinc-455 font-mono mt-0.5">
              ID: {entitlement.id}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 md:gap-3">
          <button
            onClick={() => onEdit(entitlement)}
            className="p-2 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-900 hover:dark:bg-zinc-800 rounded-lg text-zinc-650 dark:text-zinc-300 transition-colors"
          >
            <Edit className="w-4.5 h-4.5" />
          </button>
          <button
            onClick={() => onDelete(entitlement.id)}
            className="p-2 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 hover:dark:bg-red-800/20 rounded-lg text-zinc-400 hover:text-red-600 transition-colors"
          >
            <Trash2 className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>

      {/* Details Scroll Area */}
      <div className="flex-1 overflow-y-auto px-4 md:px-6 py-3 space-y-6 custom-scrollbar">
        {/* Basic Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          <div>
            <span className=" text-zinc-450 dark:text-zinc-500">
              {t("type")}
            </span>
            <p className="text-xs text-zinc-900 dark:text-zinc-200 mt-0.5">
              {entitlement.type}
            </p>
          </div>

          <div>
            <span className=" text-zinc-450 dark:text-zinc-500 font-medium block">
              {t("linkedProducts")}
            </span>
            {entitlement.products && entitlement.products.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {entitlement.products.map((prod: any) => (
                  <span
                    key={prod.id}
                    className="px-2.5 py-1 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs text-zinc-850 dark:text-zinc-300"
                  >
                    {prod.name}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-zinc-400 dark:text-zinc-500 italic">
                {t("notLinked")}
              </p>
            )}
          </div>
          <div>
            <span className=" text-zinc-450 dark:text-zinc-500 font-medium block">
              {t("table.status")}
            </span>
            <div className="mt-1">
              <StatusBadge status={entitlement.status.toLowerCase()} t={t} />
            </div>
          </div>
          {entitlement.githubRepo && (
            <div>
              <span className=" text-zinc-450 dark:text-zinc-500">
                {t("repo")}
              </span>
              <p className="text-xs text-zinc-900 dark:text-zinc-200 mt-0.5">
                {entitlement.githubRepo} ({entitlement.githubPermission || "pull"})
              </p>
            </div>
          )}
          {entitlement.discordRoleId && (
            <div>
              <span className=" text-zinc-450 dark:text-zinc-500">
                {t("discordRole")}
              </span>
              <p className="text-xs text-zinc-900 dark:text-zinc-200 mt-0.5">
                {entitlement.discordRoleId}
              </p>
            </div>
          )}
          {entitlement.framerTemplateId && (
            <div>
              <span className=" text-zinc-450 dark:text-zinc-500">
                {t("framerTemplate")}
              </span>
              <p className="text-xs text-zinc-900 dark:text-zinc-200 mt-0.5">
                {entitlement.framerTemplateId}
              </p>
            </div>
          )}
          {entitlement.licenseKey && (
            <div>
              <span className=" text-zinc-450 dark:text-zinc-500">
                {t("licenseKey")}
              </span>
              <p className="text-xs text-zinc-900 dark:text-zinc-200 mt-0.5">
                {entitlement.licenseKey}
              </p>
            </div>
          )}
          {entitlement.digitalLink && (
            <div className="col-span-1 sm:col-span-2">
              <span className=" text-zinc-450 dark:text-zinc-500">
                {t("downloadLink")}
              </span>
              <p className="text-xs text-zinc-900 dark:text-zinc-200 mt-0.5 truncate">
                {entitlement.digitalLink}
              </p>
            </div>
          )}
        </div>

        {/* Activity Table */}
        <div className="space-y-4">
          <h3 className="text-xs text-zinc-450 dark:text-zinc-555 tracking-wider flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5" /> {t("customerGrants")} ({filteredGrants.length})
          </h3>

          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full">
            <div className="flex flex-wrap items-center gap-2.5">
              <SearchInput
                placeholder={t("searchGrants")}
                value={search}
                onChange={(v) => { setSearch(v); setPageNumber(1); }}
              />
              <DataTableViewOptions
                columns={INITIAL_COLUMNS_CONFIG}
                visibleColumns={tableState.visibleColumns}
                onToggleVisibility={tableState.toggleVisibility}
                isOpen={isEditColumnsOpen}
                onToggleOpen={() => setIsEditColumnsOpen(!isEditColumnsOpen)}
                onClose={() => setIsEditColumnsOpen(false)}
                bt={t}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <FilterDropdown
                isOpen={isFilterOpen}
                onToggle={() => setIsFilterOpen(!isFilterOpen)}
                onClose={() => setIsFilterOpen(false)}
                label={t("filterStatus")}
                hasActiveFilters={statusFilter !== 'all'}
                width="w-56"
              >
                <div className="space-y-3 p-1">
                  <h4 className=" text-zinc-400 dark:text-zinc-500 tracking-wider">
                    {t("grantStatus")}
                  </h4>
                  {['all', 'pending', 'delivered', 'failed', 'revoked'].map((s) => (
                    <label key={s} className="flex items-center gap-2.5 cursor-pointer group py-0.5">
                      <input
                        type="radio"
                        checked={statusFilter === s}
                        onChange={() => { setStatusFilter(s); setPageNumber(1); }}
                        className="hidden"
                      />
                      <div className={`w-4 h-4 rounded-full border-2 ${statusFilter === s ? 'border-zinc-950 dark:border-zinc-200' : 'border-zinc-200 dark:border-zinc-800'} flex items-center justify-center transition-all`}>
                        {statusFilter === s && <div className="w-1.5 h-1.5 rounded-full bg-zinc-950 dark:bg-zinc-200" />}
                      </div>
                      <span className="text-xs text-zinc-650 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-200 capitalize">
                        {s === "all" ? t("filters.all") || "All" : s.toLowerCase()}
                      </span>
                    </label>
                  ))}
                </div>
              </FilterDropdown>
            </div>
          </div>

          <EntitlementsTable
            entitlements={paginatedGrants}
            customers={customers}
            tableState={tableState}
            loading={isGrantsLoading}
            onRetry={(id) => retryMutation.mutate(id)}
            onRevoke={(id) => revokeMutation.mutate(id)}
            actionLoadingId={actionLoadingId}
            pagination={{
              pageSize,
              setPageSize,
              pageNumber,
              setPageNumber,
              totalCount: filteredGrants.length
            }}
          />
        </div>
      </div>
    </div>
  );
}

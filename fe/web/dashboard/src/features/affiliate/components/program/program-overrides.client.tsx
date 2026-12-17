"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Plus, Percent, Tag, Trash2 } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Select } from "@/components/ui/Select";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { fetchProgramSettings, saveOverride, deleteOverride } from "../../services/affiliate";
import { ProgramSettings, ProductOption, CollectionOption } from "../../types";
import { useDataTable, PaginatedDataTable, DataTableViewOptions, ColumnDef } from "@/components/ui/data-table";

interface ProgramOverridesProps {
  initialSettings: ProgramSettings;
  products: ProductOption[];
  collections: CollectionOption[];
}

const INITIAL_COLUMNS_CONFIG = [
  { id: "tableType", label: "tableType", align: "left" as const },
  { id: "tableName", label: "tableName", align: "left" as const },
  { id: "tableRate", label: "tableRate", align: "center" as const },
  { id: "tableCalculation", label: "tableCalculation", align: "left" as const },
  { id: "tableStatus", label: "tableStatus", align: "center" as const },
  { id: "tableActions", label: "tableActions", align: "right" as const, hideMenu: true },
];

export function ProgramOverrides({ initialSettings, products, collections }: ProgramOverridesProps) {
  const queryClient = useQueryClient();
  const t = useTranslations("Affiliate.programs");

  const { data: settings } = useQuery({
    queryKey: ["affiliate", "settings"],
    queryFn: fetchProgramSettings,
    initialData: initialSettings,
  });

  const [overrideType, setOverrideType] = useState<"product" | "collection">("product");
  const [selectedTargetId, setSelectedTargetId] = useState("");
  const [overrideRate, setOverrideRate] = useState(20);
  const [overrideCalcMode, setOverrideCalcMode] = useState<"BEFORE_FEES" | "AFTER_FEES">("BEFORE_FEES");
  const [overrideActive, setOverrideActive] = useState(true);
  const [overrideShowOnMarketplace, setOverrideShowOnMarketplace] = useState(false);
  const [overrideApprovalMode, setOverrideApprovalMode] = useState<"AUTO" | "MANUAL">("AUTO");
  const [saving, setSaving] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [overrideIdToDelete, setOverrideIdToDelete] = useState<string | null>(null);

  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const tableState = useDataTable({
    initialColumns: INITIAL_COLUMNS_CONFIG,
    initialSort: { key: "tableName", direction: "asc" }
  });
  const [isEditColumnsOpen, setIsEditColumnsOpen] = useState(false);

  const overrides = settings?.overrides || [];

  const sortedOverrides = React.useMemo(() => {
    if (!tableState.sortConfig.key || !tableState.sortConfig.direction) return overrides;
    return [...overrides].sort((a, b) => {
      let aVal: any = "";
      let bVal: any = "";
      const key = tableState.sortConfig.key;

      if (key === "tableType") {
        aVal = a.productId ? "product" : "collection";
        bVal = b.productId ? "product" : "collection";
      } else if (key === "tableName") {
        aVal = a.product?.name || a.collection?.name || "";
        bVal = b.product?.name || b.collection?.name || "";
      } else if (key === "tableRate") {
        aVal = a.commissionRate;
        bVal = b.commissionRate;
      } else if (key === "tableCalculation") {
        aVal = a.calculationMode;
        bVal = b.calculationMode;
      } else if (key === "tableStatus") {
        aVal = a.isActive ? 1 : 0;
        bVal = b.isActive ? 1 : 0;
      }

      if (aVal < bVal) return tableState.sortConfig.direction === "asc" ? -1 : 1;
      if (aVal > bVal) return tableState.sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
  }, [overrides, tableState.sortConfig]);

  const paginatedOverrides = React.useMemo(() => {
    return sortedOverrides.slice((pageNumber - 1) * pageSize, pageNumber * pageSize);
  }, [sortedOverrides, pageNumber, pageSize]);

  type OverrideType = ProgramSettings["overrides"][0];

  const columns: ColumnDef<OverrideType>[] = [
    {
      id: "tableType",
      label: "tableType",
      align: "left",
      renderCell: (ov) => (
        <span className="px-2 py-0.5 rounded border border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-300">
          {ov.productId ? t("product") : t("collection")}
        </span>
      )
    },
    {
      id: "tableName",
      label: "tableName",
      align: "left",
      renderCell: (ov) => (
        <span className="font-medium text-zinc-900 dark:text-zinc-200 truncate max-w-[150px] block">
          {ov.product?.name || ov.collection?.name || "Unknown Item"}
        </span>
      )
    },
    {
      id: "tableRate",
      label: "tableRate",
      align: "center",
      renderCell: (ov) => (
        <span className="font-semibold text-zinc-900 dark:text-zinc-200">
          {ov.commissionRate}%
        </span>
      )
    },
    {
      id: "tableCalculation",
      label: "tableCalculation",
      align: "left",
      renderCell: (ov) => (
        <span className="text-zinc-600 dark:text-zinc-400">
          {ov.calculationMode === "BEFORE_FEES" ? t("beforeFees") : t("afterFees")}
        </span>
      )
    },
    {
      id: "tableStatus",
      label: "tableStatus",
      align: "center",
      renderCell: (ov) => (
        <span className={`inline-block w-2 h-2 rounded-full ${ov.isActive ? "bg-zinc-900 dark:bg-zinc-200" : "bg-zinc-400"}`} />
      )
    },
    {
      id: "tableActions",
      label: "tableActions",
      align: "right",
      renderCell: (ov) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleDeleteClick(ov.id);
          }}
          className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-200 rounded text-zinc-400 transition-colors active:scale-90"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      )
    }
  ];

  const targetOptions = overrideType === "product"
    ? products.map((p) => ({
      value: p.id,
      label: `${p.name} ($${Number(p.price).toFixed(2)})`,
      searchLabel: p.name,
    }))
    : collections.map((c) => ({
      value: c.id,
      label: c.name,
      searchLabel: c.name,
    }));

  const handleAddOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTargetId) {
      toast.error(t("selectTargetError"));
      return;
    }
    try {
      setSaving(true);
      await saveOverride({
        productId: overrideType === "product" ? selectedTargetId : undefined,
        collectionId: overrideType === "collection" ? selectedTargetId : undefined,
        commissionRate: overrideRate,
        calculationMode: overrideCalcMode,
        isActive: overrideActive,
        showOnMarketplace: overrideShowOnMarketplace,
        approvalMode: overrideApprovalMode,
      });
      toast.success(t("overrideAdded"));
      setSelectedTargetId("");
      setOverrideShowOnMarketplace(false);
      setOverrideApprovalMode("AUTO");
      await queryClient.invalidateQueries({ queryKey: ["affiliate", "settings"] });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save override");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = (id: string) => {
    setOverrideIdToDelete(id);
    setIsConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!overrideIdToDelete) return;
    try {
      await deleteOverride(overrideIdToDelete);
      toast.success(t("overrideDeleted"));
      await queryClient.invalidateQueries({ queryKey: ["affiliate", "settings"] });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to delete override");
    } finally {
      setIsConfirmOpen(false);
      setOverrideIdToDelete(null);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <form onSubmit={handleAddOverride} className="lg:col-span-1 p-6 border border-zinc-200 dark:border-white/10 rounded-xl space-y-4 ">
        <h3 className="text-sm  text-zinc-900 dark:text-zinc-200 flex items-center gap-2">
          <Plus className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
          {t("addOverride")}
        </h3>

        <div className="flex border border-zinc-200 dark:border-zinc-800 rounded-lg p-0.5 ">
          {(["product", "collection"] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => { setOverrideType(type); setSelectedTargetId(""); }}
              className={`flex-1 py-1.5  rounded-md transition-all ${overrideType === type ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-200  " : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-300"}`}
            >
              {type === "product" ? t("product") : t("collection")}
            </button>
          ))}
        </div>

        <div className="space-y-1.5">
          <label className="  text-zinc-700 dark:text-zinc-300">{t("selectTarget")}</label>
          <Select
            searchable={true}
            value={selectedTargetId}
            onChange={(val) => setSelectedTargetId(val)}
            placeholder={overrideType === "product" ? t("chooseProduct") : t("chooseCollection")}
            options={targetOptions}
            className="mt-2"
          />
        </div>

        <div className="space-y-1.5 mt-8">
          <label className="  text-zinc-700 dark:text-zinc-300">{t("commissionRatePercent")}</label>
          <div className="relative mt-2">
            <input
              type="number"
              min="1"
              max="100"
              required
              value={overrideRate}
              onChange={(e) => setOverrideRate(Number(e.target.value))}
              className="w-full px-3.5 py-2 bg-transparent border border-zinc-300 dark:border-white/10 rounded-lg text-sm text-zinc-950 dark:text-zinc-200"
            />
            <Percent className="w-4 h-4 text-zinc-400 absolute right-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        <div className="space-y-1.5 mt-8">
          <label className="  text-zinc-700 dark:text-zinc-300">{t("revenueCalculationMode")}</label>
          <Select
            className="mt-2"
            searchable={false}
            value={overrideCalcMode}
            onChange={(val) => setOverrideCalcMode(val as "BEFORE_FEES" | "AFTER_FEES")}
            options={[
              { value: "BEFORE_FEES", label: t("beforeFeesOption") },
              { value: "AFTER_FEES", label: t("afterFeesOption") },
            ]}
          />
        </div>

        <div className="space-y-1.5 mt-8">
          <label className="  text-zinc-700 dark:text-zinc-300">{t("approvalWorkflow")}</label>
          <Select
            className="mt-2"
            searchable={false}
            value={overrideApprovalMode}
            onChange={(val) => setOverrideApprovalMode(val as "AUTO" | "MANUAL")}
            options={[
              { value: "AUTO", label: t("autoApprove") },
              { value: "MANUAL", label: t("manualReview") },
            ]}
          />
        </div>

        <div className="flex items-center justify-between p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 ">
          <span className="text-zinc-700 dark:text-zinc-300 ">{t("statusActive")}</span>
          <input
            type="checkbox"
            checked={overrideActive}
            onChange={(e) => setOverrideActive(e.target.checked)}
            className="w-10 h-5 rounded-full bg-zinc-200 dark:bg-zinc-800 appearance-none checked:bg-zinc-950 dark:checked:bg-white transition-all relative before:content-[''] before:absolute before:w-4 before:h-4 before:bg-white dark:checked:before:bg-zinc-950 before:rounded-full before:top-0.5 before:left-0.5 checked:before:translate-x-5 before:transition-all cursor-pointer"
          />
        </div>

        <div className="flex items-center justify-between p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 ">
          <span className="text-zinc-700 dark:text-zinc-300 ">{t("showOnMarketplace")}</span>
          <input
            type="checkbox"
            checked={overrideShowOnMarketplace}
            onChange={(e) => setOverrideShowOnMarketplace(e.target.checked)}
            className="w-10 h-5 rounded-full bg-zinc-200 dark:bg-zinc-800 appearance-none checked:bg-zinc-950 dark:checked:bg-white transition-all relative before:content-[''] before:absolute before:w-4 before:h-4 before:bg-white dark:checked:before:bg-zinc-950 before:rounded-full before:top-0.5 before:left-0.5 checked:before:translate-x-5 before:transition-all cursor-pointer"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full inline-flex mt-5 items-center justify-center gap-2 px-4 py-2 bg-zinc-950 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-950 rounded-lg   hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-all disabled:opacity-50 active:scale-95 "
        >
          {saving ? t("saving") : t("saveOverride")}
        </button>
      </form>

      <div className="lg:col-span-2 p-6 border border-zinc-200 dark:border-white/10 rounded-xl space-y-4 ">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-200">{t("overridesConfigurations")}</h3>
          {overrides.length > 0 && (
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
        {overrides.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-600 dark:text-zinc-400">
            <Tag className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
            <p className="">{t("noOverrides")}</p>
          </div>
        ) : (
          <PaginatedDataTable
            data={paginatedOverrides}
            columns={columns}
            tableState={tableState}
            emptyIcon={<Tag className="w-6 h-6" />}
            emptyText={t("noOverrides")}
            getKey={(ov) => ov.id}
            bt={t}
            pagination={{
              pageSize,
              setPageSize,
              pageNumber,
              setPageNumber,
              totalCount: overrides.length
            }}
          />
        )}
      </div>
      <ConfirmModal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title={t("deleteOverrideTitle") || "Delete Override?"}
        description={t("deleteOverrideConfirm")}
        isDestructive={true}
      />
    </div>
  );
}

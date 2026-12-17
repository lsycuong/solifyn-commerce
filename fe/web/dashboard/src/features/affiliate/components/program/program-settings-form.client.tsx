"use client";

import React, { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Info, Percent } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Select } from "@/components/ui/Select";
import { fetchProgramSettings, saveProgramSettings } from "../../services/affiliate";
import { ProgramSettings } from "../../types";

interface ProgramSettingsFormProps {
  initialSettings: ProgramSettings;
}

export function ProgramSettingsForm({ initialSettings }: ProgramSettingsFormProps) {
  const queryClient = useQueryClient();
  const t = useTranslations("Affiliate.programs");

  const { data: settings } = useQuery({
    queryKey: ["affiliate", "settings"],
    queryFn: fetchProgramSettings,
    initialData: initialSettings,
  });

  const [commissionRate, setCommissionRate] = useState(30);
  const [calculationMode, setCalculationMode] = useState<"BEFORE_FEES" | "AFTER_FEES">("BEFORE_FEES");
  const [showOnMarketplace, setShowOnMarketplace] = useState(false);
  const [approvalMode, setApprovalMode] = useState<"AUTO" | "MANUAL">("AUTO");
  const [isActive, setIsActive] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings?.defaultProgram) {
      setCommissionRate(Number(settings.defaultProgram.commissionRate));
      setCalculationMode(settings.defaultProgram.calculationMode);
      setShowOnMarketplace(settings.defaultProgram.showOnMarketplace);
      setApprovalMode(settings.defaultProgram.approvalMode || "AUTO");
      setIsActive(settings.defaultProgram.isActive);
    }
  }, [settings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      await saveProgramSettings({
        commissionRate,
        calculationMode,
        showOnMarketplace,
        approvalMode,
        isActive,
      });
      toast.success(t("saveSuccess"));
      await queryClient.invalidateQueries({ queryKey: ["affiliate", "settings"] });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : t("saveError"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
      <form onSubmit={handleSubmit} className="xl:col-span-2 space-y-6 border border-zinc-200 dark:border-white/10 rounded-xl p-6 ">
        <div className="space-y-4">
          <h3 className="text-base text-zinc-900 dark:text-zinc-200">{t("programConfiguration")}</h3>

          <div className="flex items-center justify-between p-3.5 rounded-xl border border-zinc-200 dark:border-white/5">
            <div>
              <span className="text-sm text-zinc-900 dark:text-zinc-200 block">{t("enableAffiliate")}</span>
              <span className="text-zinc-600 dark:text-zinc-400 ">{t("enableAffiliateDesc")}</span>
            </div>
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-12 h-6 rounded-full bg-zinc-200 dark:bg-zinc-800 cursor-pointer appearance-none checked:bg-zinc-950 dark:checked:bg-white transition-all relative before:content-[''] before:absolute before:w-5 before:h-5 before:bg-white dark:checked:before:bg-zinc-950 before:rounded-full before:top-0.5 before:left-0.5 checked:before:translate-x-6 before:transition-all"
            />
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl border border-zinc-200 dark:border-white/5">
            <div>
              <span className="text-sm text-zinc-900 dark:text-zinc-200 block">{t("publishMarketplace")}</span>
              <span className="text-zinc-600 dark:text-zinc-400 ">{t("publishMarketplaceDesc")}</span>
            </div>
            <input
              type="checkbox"
              checked={showOnMarketplace}
              onChange={(e) => setShowOnMarketplace(e.target.checked)}
              className="w-12 h-6 rounded-full bg-zinc-200 dark:bg-zinc-800 cursor-pointer appearance-none checked:bg-zinc-950 dark:checked:bg-white transition-all relative before:content-[''] before:absolute before:w-5 before:h-5 before:bg-white dark:checked:before:bg-zinc-950 before:rounded-full before:top-0.5 before:left-0.5 checked:before:translate-x-6 before:transition-all"
            />
          </div>

          <div className="space-y-1.5 mt-10">
            <label className="text-zinc-700 dark:text-zinc-300">{t("approvalWorkflow")}</label>
            <div className="grid mt-2 grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setApprovalMode("AUTO")}
                className={`p-3 text-left border rounded-xl flex flex-col justify-between transition-all ${approvalMode === "AUTO" ? "border-zinc-950 dark:border-white" : "border-zinc-200 dark:border-white/5 hover:bg-zinc-50 dark:hover:bg-zinc-900/50"}`}
              >
                <span className="text-zinc-900 dark:text-zinc-200">{t("autoApprove")}</span>
                <span className="text-zinc-600 dark:text-zinc-400 mt-1">{t("approvalWorkflowDescAuto")}</span>
              </button>
              <button
                type="button"
                onClick={() => setApprovalMode("MANUAL")}
                className={`p-3 text-left border rounded-xl flex flex-col justify-between transition-all ${approvalMode === "MANUAL" ? "border-zinc-950 dark:border-white" : "border-zinc-200 dark:border-white/5 hover:bg-zinc-50 dark:hover:bg-zinc-900/50"}`}
              >
                <span className="text-zinc-900 dark:text-zinc-200">{t("manualReview")}</span>
                <span className="text-zinc-600 dark:text-zinc-400 mt-1">{t("approvalWorkflowDescManual")}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-10">
            <div className="space-y-1.5">
              <label className="text-zinc-700 dark:text-zinc-300">{t("commissionRatePercent")}</label>
              <div className="relative mt-2">
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={commissionRate}
                  onChange={(e) => setCommissionRate(Number(e.target.value))}
                  className="w-full px-3.5 py-2 bg-transparent border border-zinc-300 dark:border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-zinc-400 text-sm text-zinc-950 dark:text-zinc-200"
                />
                <Percent className="w-4 h-4 text-zinc-400 absolute right-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-zinc-700 dark:text-zinc-300">{t("revenueCalculationMode")}</label>
              <Select
                className="mt-2"
                searchable={false}
                value={calculationMode}
                onChange={(val) => setCalculationMode(val as "BEFORE_FEES" | "AFTER_FEES")}
                options={[
                  { value: "BEFORE_FEES", label: t("beforeFeesOption") },
                  { value: "AFTER_FEES", label: t("afterFeesOption") },
                ]}
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center px-4 py-2 bg-zinc-950 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-950 rounded-lg hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-all disabled:opacity-50 active:scale-95 "
          >
            {saving ? t("saving") : t("saveConfiguration")}
          </button>
        </div>
      </form>

      <div className="space-y-4">
        <div className="p-5 rounded-xl border border-zinc-200 dark:border-white/10 space-y-4 ">
          <div>
            <h3 className="text-sm text-zinc-900 dark:text-zinc-200">{t("programHealth")}</h3>
            <p className="text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 mt-1">{t("programHealthDesc")}</p>
          </div>
          <div className="space-y-3">
            {[
              { label: t("programStatus"), value: isActive ? t("enabled") : t("disabled") },
              { label: t("marketplaceVisibility"), value: showOnMarketplace ? t("visible") : t("private") },
              { label: t("approvalWorkflow"), value: approvalMode === "AUTO" ? t("autoApprove") : t("manualReview") },
              { label: t("defaultRate"), value: `${commissionRate}%` },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-3">
                <span className="text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">{item.label}</span>
                <span className="text-zinc-900 dark:text-zinc-200 text-right">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 rounded-xl border border-zinc-200 dark:border-white/10 space-y-3 ">
          <h3 className="text-sm text-zinc-900 dark:text-zinc-200">{t("operatingNotes")}</h3>
          <div className="space-y-3 text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 leading-relaxed">
            <p>{t("operatingNoteApproval")}</p>
            <p>{t("operatingNoteOverrides")}</p>
            <p>{t("operatingNoteLedger")}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

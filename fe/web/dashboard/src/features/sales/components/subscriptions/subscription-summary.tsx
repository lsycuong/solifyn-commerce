"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Loader2, Info } from "lucide-react";
import { DetailedDate } from "@/components/ui/DetailedDate";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { getCurrencySymbol, getCurrencyDivisor } from "@/lib/currencies";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";
import { ISubscription } from "@/features/sales/types/subscription";

interface SubscriptionSummaryProps {
  subscription: ISubscription;
  refetch: () => void;
}

export function SubscriptionSummary({ subscription, refetch }: SubscriptionSummaryProps) {
  const t = useTranslations("Customers");
  const [performingAction, setPerformingAction] = useState<string | null>(null);
  const [freeDaysInput, setFreeDaysInput] = useState<string>("30");
  const [modalConfig, setModalConfig] = useState<{ type: "cancel_at_renewal" | "cancel_immediately" | "add_free_days" | "pause" | "resume" | null }>({ type: null });

  const performAction = async (action: string, bodyData?: object) => {
    setPerformingAction(action);
    try {
      await apiFetch(`/subscriptions/${subscription.id}/${action}`, { method: "POST", body: JSON.stringify(bodyData) });
      toast.success(t("membership.actionSuccess") || "Action processed successfully!");
      refetch();
    } catch {
      toast.error(t("membership.actionError") || "Failed to process action");
    } finally {
      setPerformingAction(null);
    }
  };

  let displayStatus = subscription.status;
  let statusBadgeLabel: string | null = null;
  if (subscription.payment_collection_paused) {
    displayStatus = "paused";
  } else if (subscription.cancel_at_period_end && subscription.renewal_period_end) {
    const end = new Date(subscription.renewal_period_end);
    const now = new Date();
    const diff = end.getTime() - now.getTime();
    if (diff > 0) {
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      displayStatus = "canceling";
      statusBadgeLabel = t("membership.cancelingIn", { time: days > 0 ? `${days}d ${hours}h` : `${hours}h` }) || `Canceling in ${days > 0 ? `${days}d ${hours}h` : `${hours}h`}`;
    }
  }

  const renewalPeriodEnd = subscription.renewal_period_end;
  let remainingDays = 0;
  if (renewalPeriodEnd) {
    const diffMs = new Date(renewalPeriodEnd).getTime() - Date.now();
    if (diffMs > 0) {
      remainingDays = Math.max(0, Math.ceil(diffMs / (24 * 60 * 60 * 1000)));
    }
  }

  const priceAmount = Number(subscription.amount || 0).toFixed(2);
  const currencySymbol = getCurrencySymbol(subscription.currency || "USD");
  const isPaused = subscription.payment_collection_paused;
  const isCanceled = subscription.status === "canceled";
  const isCanceling = subscription.cancel_at_period_end;

  return (
    <div className="p-6 border border-zinc-200 dark:border-white/10 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
      <div className="space-y-1 text-left">
        <div className="flex items-center gap-3 flex-wrap">
          <h2 className="text-base  text-zinc-950 dark:text-zinc-100 tracking-tight">{subscription.product?.title || "Unknown Product"}</h2>
          <StatusBadge status={displayStatus} t={t}>{statusBadgeLabel}</StatusBadge>
        </div>
        <p className=" text-zinc-500 dark:text-zinc-400 font-normal">{t("subDetail.summary.qty")}</p>
        <p className="  text-zinc-950 dark:text-zinc-100 tracking-tight pt-1">
          {subscription.renewal_period_end ? (
            t("subDetail.summary.billedMonthly", { symbol: currencySymbol, amount: priceAmount })
          ) : (
            t("subDetail.summary.billedOneTime", { symbol: currencySymbol, amount: priceAmount })
          )}
        </p>
        <div className=" text-zinc-500 dark:text-zinc-400 flex items-center gap-1 font-normal pt-0.5">
          {subscription.renewal_period_end ? (
            <><span>{t("subDetail.summary.nextBilling")}</span><DetailedDate date={subscription.renewal_period_end} /></>
          ) : (
            <><span>{t("subDetail.summary.created")}</span><DetailedDate date={subscription.joined_at} /></>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap shrink-0">
        <button type="button" onClick={() => setModalConfig({ type: "add_free_days" })} disabled={performingAction !== null} className="px-3 py-2  bg-zinc-100 dark:bg-zinc-800/70  rounded-lg hover:bg-zinc-200/70 dark:hover:bg-zinc-800 transition-all  text-zinc-950 dark:text-zinc-200 disabled:opacity-50">
          {t("membership.actions.addFreeDays")}
        </button>
        <button type="button" onClick={() => setModalConfig({ type: isPaused ? "resume" : "pause" })} disabled={performingAction !== null} className="px-3 py-2  bg-zinc-100 dark:bg-zinc-800/70  rounded-lg hover:bg-zinc-200/70 dark:hover:bg-zinc-800 transition-all  text-zinc-950 dark:text-zinc-200 disabled:opacity-50">
          {isPaused ? t("membership.actions.resume") : t("membership.actions.pause")}
        </button>
        {isCanceling ? (
          <button type="button" onClick={() => performAction("uncancel")} disabled={performingAction !== null || isCanceled} className="px-3 py-2  bg-zinc-100 dark:bg-zinc-800/70 rounded-lg hover:bg-zinc-200/70 dark:hover:bg-zinc-800 transition-all  text-zinc-955 dark:text-zinc-200 disabled:opacity-50 flex items-center gap-1">
            {performingAction === "uncancel" && <Loader2 className="w-3 h-3 animate-spin" />}
            <span>{t("membership.actions.uncancel")}</span>
          </button>
        ) : (
          <>
            <button type="button" onClick={() => setModalConfig({ type: "cancel_at_renewal" })} disabled={performingAction !== null || isCanceled} className="px-3 py-2 bg-red-500/10 dark:bg-red-500/10 rounded-lg hover:bg-red-500/20 hover:dark:bg-red-500/20 transition-all text-red-600 dark:text-red-400 disabled:opacity-50 flex items-center gap-1">
              <span>{t("membership.actions.cancelAtRenewal")}</span>
            </button>
            <button type="button" onClick={() => setModalConfig({ type: "cancel_immediately" })} disabled={performingAction !== null || isCanceled} className="px-3 py-2 bg-red-600/20 dark:bg-red-500/20 rounded-lg hover:bg-red-655 hover:dark:bg-red-600 hover:text-white transition-all text-red-600 dark:text-red-400 disabled:opacity-50 flex items-center gap-1">
              <span>{t("membership.actions.cancelImmediately")}</span>
            </button>
          </>
        )}
      </div>

      <ConfirmModal isOpen={modalConfig.type === "cancel_at_renewal"} onClose={() => setModalConfig({ type: null })} onConfirm={async () => { await performAction("cancel", { cancellation_mode: "at_period_end" }); setModalConfig({ type: null }); }} title={t("membership.prompts.cancelAtRenewalTitle") || t("membership.actions.cancelAtRenewal")} description={
        <div className="space-y-2 text-left">{t("membership.prompts.cancelAtRenewalConfirm")}
          {subscription.renewal_period_end && <p className=" text-amber-600 dark:text-amber-400 flex items-center gap-1 font-medium pt-1"><Info className="w-3.5 h-3.5" />{t("subDetail.summary.cancelWarning")}</p>}
        </div>
      } isDestructive isLoading={performingAction === "cancel"} />

      <ConfirmModal isOpen={modalConfig.type === "cancel_immediately"} onClose={() => setModalConfig({ type: null })} onConfirm={async () => { await performAction("cancel", { cancellation_mode: "immediate" }); setModalConfig({ type: null }); }} title={t("membership.prompts.cancelImmediatelyTitle") || t("membership.actions.cancelImmediately")} description={
        <div className="space-y-2 text-left">{t("membership.prompts.cancelImmediatelyConfirm")}
        </div>
      } isDestructive isLoading={performingAction === "cancel"} />

      <ConfirmModal isOpen={modalConfig.type === "add_free_days"} onClose={() => setModalConfig({ type: null })} onConfirm={async () => { if (freeDaysInput) { await performAction("add_free_days", { free_days: parseInt(freeDaysInput) }); setModalConfig({ type: null }); } }} title={t("membership.actions.addFreeDays")} description={
        <div className="space-y-3 pt-2 text-left">
          <p className="text-zinc-500 dark:text-zinc-400 ">{t("membership.prompts.addFreeDays") || "How many free days?"}</p>
          <input type="number" value={freeDaysInput} onChange={(e) => setFreeDaysInput(e.target.value)} className="w-full px-3 py-2 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-white/10 rounded-lg focus:outline-none focus:ring-1 focus:ring-zinc-400 transition-all text-zinc-955 dark:text-zinc-200 " placeholder="e.g. 30" autoFocus />
        </div>
      } confirmText={t("membership.actions.addFreeDays") || "Add Free Days"} isLoading={performingAction === "add_free_days"} confirmDisabled={!freeDaysInput || isNaN(parseInt(freeDaysInput))} />

      <ConfirmModal isOpen={modalConfig.type === "pause"} onClose={() => setModalConfig({ type: null })} onConfirm={async () => { await performAction("pause", { void_payments: false }); setModalConfig({ type: null }); }} title={t("membership.actions.pause")} description={t("membership.prompts.pauseConfirm") || "Are you sure?"} isLoading={performingAction === "pause"} />
      <ConfirmModal isOpen={modalConfig.type === "resume"} onClose={() => setModalConfig({ type: null })} onConfirm={async () => { await performAction("resume"); setModalConfig({ type: null }); }} title={t("membership.actions.resume")} description={t("membership.prompts.resumeConfirm") || "Are you sure?"} isLoading={performingAction === "resume"} />


    </div>
  );
}

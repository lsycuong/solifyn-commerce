"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Building, Percent, TrendingUp, Plus, Clock, CheckCircle, HelpCircle, Copy, Check } from "lucide-react";
import { joinProgram } from "../../services/affiliate";
import { MarketplaceStore } from "../../types";

interface MarketplaceCardProps {
  store: MarketplaceStore;
  onRefresh: () => Promise<void>;
}

export function MarketplaceCard({ store, onRefresh }: MarketplaceCardProps) {
  const t = useTranslations("Affiliate.marketplace");
  const [joining, setJoining] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleJoin = async () => {
    try {
      setJoining(true);
      const conn = await joinProgram(store.businessId);
      if (conn.status === "ACTIVE") {
        toast.success(t("joinActive"));
      } else {
        toast.success(t("joinPending"));
      }
      await onRefresh();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : t("joinPending"));
    } finally {
      setJoining(false);
    }
  };

  const handleCopy = async () => {
    if (!store.partnerCode) {
      toast.error(t("missingReferralCode"));
      return;
    }
    const sub = store.subdomain || "store";
    const isLive = typeof window !== "undefined" ? (localStorage.getItem("solifyn_is_live") !== "false" && !document.cookie.includes("solifyn_is_live=false")) : true;
    const rawStoreUrl = isLive
      ? process.env.NEXT_PUBLIC_STORE_URL
      : (process.env.NEXT_PUBLIC_TEST_STORE_URL || process.env.NEXT_PUBLIC_STORE_URL);
    const storeUrl = (rawStoreUrl || "http://localhost:3002").replace(/\/$/, "");
    let referralLink = "";
    if (store.type === "product" && store.productId) {
      referralLink = `${storeUrl}/${sub}/product/${store.productId}?aff=${store.partnerCode}`;
    } else {
      referralLink = `${storeUrl}/${sub}?aff=${store.partnerCode}`;
    }

    try {
      await navigator.clipboard.writeText(referralLink);
      setCopied(true);
      toast.success(t("copySuccess"));
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(t("copyError"));
    }
  };

  const uniqueId = store.productId
    ? `${store.businessId}-prod-${store.productId}`
    : (store.collectionId ? `${store.businessId}-coll-${store.collectionId}` : store.businessId);

  return (
    <div className="p-4 sm:p-6 rounded-xl border border-zinc-200 dark:border-white/10 flex flex-col justify-between space-y-4 sm:space-y-6 relative overflow-hidden ">
      <div className="space-y-4">
        <div className="flex justify-between items-start">
          <span className="px-2 py-0.5 text-[9px] font-semibold border border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-300 rounded-md bg-zinc-50 dark:bg-zinc-900/50">
            {store.type === "product" ? t("productOffer") : store.type === "collection" ? t("collectionOffer") : t("storewide")}
          </span>
        </div>

        <div className="flex items-start gap-2.5 sm:gap-3">
          {store.avatarUrl ? (
            <img src={store.avatarUrl} alt={store.storeName} className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl object-cover border border-zinc-200 dark:border-white/10 shrink-0" />
          ) : (
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center border border-zinc-200 dark:border-white/10 shrink-0">
              <Building className="w-5 h-5 sm:w-6 sm:h-6 text-zinc-600 dark:text-zinc-400" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h3 className="text-sm sm:text-base font-semibold text-zinc-900 dark:text-zinc-200 tracking-tight truncate">
              {store.type === "product" ? store.productName : store.type === "collection" ? store.collectionName : store.storeName}
            </h3>
            <p className="text-[9px] sm:text-[10px] text-zinc-400 dark:text-zinc-600 dark:text-zinc-400 font-medium truncate">
              {store.type === "product" || store.type === "collection" ? t("storeLabel", { store: store.storeName }) : t("allProducts")}
            </p>
            {store.type === "product" && (
              <p className="text-[10px] sm:text-[11px] font-semibold text-zinc-900 dark:text-zinc-200 mt-1">
                {t("price", { price: store.price?.toFixed(2) || "0.00" })}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:gap-4 pt-3 border-t border-zinc-100 dark:border-zinc-800">
          <div className="space-y-1">
            <span className="text-[9px] sm:text-[10px] font-medium text-zinc-400  block">{t("commission")}</span>
            <div className="flex items-center gap-0.5 sm:gap-1">
              <Percent className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-400 shrink-0" />
              <span className="text-sm sm:text-base font-semibold text-zinc-900 dark:text-zinc-200">{store.commissionRate}%</span>
            </div>
            <span className="text-[8px] sm:text-[9px] text-zinc-400 block font-medium leading-none truncate">
              {store.calculationMode === "BEFORE_FEES" ? t("beforeFees") : t("afterFees")}
            </span>
          </div>

          <div className="space-y-1">
            <span className="text-[9px] sm:text-[10px] font-medium text-zinc-400  block">{t("volume30d")}</span>
            <div className="flex items-center gap-0.5 sm:gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-400 shrink-0" />
              <span className="text-sm sm:text-base font-semibold text-zinc-900 dark:text-zinc-200 truncate">
                ${store.gmv.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-2">
        {store.status === "NOT_JOINED" && (
          <button
            onClick={handleJoin}
            disabled={joining}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-950 dark:bg-zinc-200 hover:bg-zinc-800 dark:hover:bg-zinc-100 text-zinc-200 dark:text-zinc-950 font-medium text-xs transition-all active:scale-[0.98] disabled:opacity-50 "
          >
            <Plus className="w-3.5 h-3.5" />
            {t("joinProgram")}
          </button>
        )}

        {store.status === "PENDING_APPROVAL" && (
          <div className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-300 font-medium text-xs">
            <Clock className="w-3.5 h-3.5" />
            {t("pendingApproval")}
          </div>
        )}

        {store.status === "ACTIVE" && (
          <div className="space-y-2">
            <div className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-300 font-medium text-[11px] sm:text-xs">
              <CheckCircle className="w-3.5 h-3.5 shrink-0" />
              {t("activePartner")}
            </div>
            <button
              onClick={handleCopy}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-950 dark:text-zinc-200 font-medium text-[11px] sm:text-xs transition-all active:scale-[0.98] "
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                  <span>{t("copied")}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 shrink-0" />
                  <span>{t("copyLink")}</span>
                </>
              )}
            </button>
          </div>
        )}

        {store.status === "REJECTED" && (
          <div className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-300 font-medium text-xs">
            <HelpCircle className="w-3.5 h-3.5" />
            {t("requestDeclined")}
          </div>
        )}

        {store.status === "ARCHIVED" && (
          <div className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 font-medium text-xs">
            {t("archived")}
          </div>
        )}
      </div>
    </div>
  );
}

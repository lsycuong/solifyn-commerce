"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { ISubscription, IPayment, IProduct } from "@/features/sales/types/subscription";
import { getCurrencySymbol } from "@/lib/currencies";
import { motion, AnimatePresence } from "framer-motion";
import { Gauge, Package, Sliders, Minus, Plus, AlertCircle, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";
import { Select } from "@/components/ui/Select";

const PRORATION_OPTIONS = [
  { value: "do_not_bill", label: "Do not bill (Apply immediately, no charges)" },
  { value: "prorated_immediately", label: "Prorated immediately (Refund / Charge proration)" },
  { value: "full_immediately", label: "Full price immediately (Charge/Refund full difference)" },
  { value: "difference_immediately", label: "Difference immediately" },
];

interface IPurchasedAddon {
  productId: string;
  name: string;
  imageUrl: string | null;
  quantity: number;
}

interface SubscriptionMetersAddonsProps {
  subscription: ISubscription;
  latestPayment?: IPayment;
  product?: IProduct;
  purchasedAddons?: IPurchasedAddon[];
  refetch?: () => void;
}

export function SubscriptionMetersAddons({
  subscription,
  latestPayment,
  product,
  purchasedAddons,
  refetch,
}: SubscriptionMetersAddonsProps) {
  const t = useTranslations("Customers");

  // Safe array fallback check: If purchasedAddons is defined and non-empty, use it. Otherwise, map fallback values.
  const selectedAddons: IPurchasedAddon[] = (purchasedAddons && purchasedAddons.length > 0)
    ? purchasedAddons
    : (latestPayment?.checkout?.customFields?.selectedAddons || []).map((addon) => ({
      productId: addon.productId,
      name: addon.name || t("subDetail.metersAddons.addonFallback"),
      imageUrl: null,
      quantity: addon.quantity,
    }));

  const currencySymbol = getCurrencySymbol(subscription.currency || "USD");

  // Local state for adjusting seats
  const [editingAddonId, setEditingAddonId] = useState<string | null>(null);
  const [newQuantity, setNewQuantity] = useState<number>(0);
  const [prorationType, setProrationType] = useState<string>("do_not_bill");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const planType = subscription.plan?.planType || (subscription as any).planType || product?.pricingType;
  const showMeters = product?.pricingType === "usage_based" || subscription.product?.pricingType === "usage_based" || planType === "usage_based";
  const showAddons = !showMeters && (planType === "renewal" || planType === "subscription" || product?.pricingType === "renewal" || subscription.product?.pricingType === "renewal");

  // Initialize new seat count when addon is selected
  useEffect(() => {
    if (editingAddonId) {
      const addon = selectedAddons.find((a) => a.productId === editingAddonId);
      if (addon) {
        setNewQuantity(addon.quantity);
        setProrationType("do_not_bill");
      }
    }
  }, [editingAddonId]);

  const handleAdjustSeats = async (addonProductId: string) => {
    setIsSubmitting(true);
    try {
      await apiFetch(`/subscriptions/${subscription.id}/adjust_seats`, {
        method: "POST",
        body: JSON.stringify({
          addonProductId,
          newQuantity,
          prorationType,
        }),
      });
      toast.success(t("subDetail.metersAddons.successAdjust"));
      setEditingAddonId(null);
      if (refetch) {
        refetch();
      }
    } catch (err: any) {
      toast.error(err?.message || t("subDetail.metersAddons.failAdjust"));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!showMeters && !showAddons) return null;

  return (
    <div className={`grid grid-cols-1 ${showMeters && showAddons ? "md:grid-cols-2" : ""}  gap-10 md:gap-14 pt-2`}>
      {/* Associated Meters */}
      {showMeters && (
        <div className="space-y-3 text-left">
          <div className="space-y-1">
            <h3 className=" font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              {t("subDetail.metersAddons.metersHeader")}
            </h3>
          </div>

          {product?.productMeters && product.productMeters.length > 0 ? (
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800 w-full border border-zinc-200 dark:border-zinc-800  rounded-xl py-3 px-6">
              {product.productMeters.map((pm, idx) => (
                <div key={idx} className="group py-4 flex items-center justify-between gap-6">
                  <div className="space-y-1">
                    <p className=" font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-zinc-955 dark:group-hover:text-white transition-colors">{pm.meter?.name || t("subDetail.metersAddons.meterFallback")}</p>
                    <p className=" text-zinc-600 dark:text-zinc-400 font-medium">
                      {currencySymbol}{Number(pm.pricePerUnit).toFixed(2)} <span className="text-zinc-400 dark:text-zinc-500 font-normal">{t("subDetail.metersAddons.units", { units: pm.billingUnits || 1000 })}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="inline-flex items-center gap-1  border border-zinc-200/50 dark:border-zinc-800/80 px-2 py-0.5 rounded-full text-zinc-650 dark:text-zinc-400 ">
                      {t("subDetail.metersAddons.threshold", { threshold: pm.freeThreshold || 0 })}
                    </span>

                    {/* Simple sleek usage indicator graphic */}
                    <div className="w-20 bg-zinc-100 dark:bg-zinc-900/60 h-1 rounded-full overflow-hidden">
                      <div className="bg-zinc-400 dark:bg-zinc-500 h-full rounded-full w-1/3 group-hover:bg-zinc-500 dark:group-hover:bg-zinc-400 transition-all duration-300"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-10 text-center text-zinc-400 dark:text-zinc-500 italic w-full border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl bg-transparent">
              {t("subDetail.metersAddons.noMeters")}
            </div>
          )}
        </div>
      )}

      {/* Purchased Add-ons */}
      {showAddons && (
        <div className="space-y-3 text-left ">
          <div className="space-y-1">
            <h3 className=" font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              {t("subDetail.metersAddons.addonsHeader")}
            </h3>
          </div>

          {selectedAddons.length > 0 ? (
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800 w-full border border-zinc-200 dark:border-zinc-800  rounded-xl p-6">
              {selectedAddons.map((addon, idx) => {
                const isEditing = editingAddonId === addon.productId;
                return (
                  <div key={idx} className="group py-4 space-y-4 border border-zinc-200 dark:border-zinc-800  rounded-xl p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3.5 min-w-0">
                        {addon.imageUrl ? (
                          <img
                            src={addon.imageUrl.startsWith('http') ? addon.imageUrl : `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}${addon.imageUrl}`}
                            alt={addon.name || t("subDetail.metersAddons.addonFallback")}
                            className="w-10 h-10 rounded-xl object-cover flex-shrink-0 border border-zinc-200/60 dark:border-zinc-800/70 "
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-xl bg-zinc-100/60 dark:bg-zinc-900/40 flex-shrink-0 flex items-center justify-center border border-zinc-200/60 dark:border-zinc-800/70 ">
                            <span className="text-zinc-500 dark:text-zinc-400  ">{addon.name?.[0]?.toUpperCase() || '+'}</span>
                          </div>
                        )}
                        <div className="min-w-0 space-y-0.5">
                          <p className=" font-semibold text-zinc-900 dark:text-zinc-100 truncate group-hover:text-zinc-955 dark:group-hover:text-white transition-colors">{addon.name || t("subDetail.metersAddons.addonFallback")}</p>
                        </div>
                        <div className="h-10 w-[1px] border border-zinc-300 dark:border-zinc-700 rounded-full" />
                        <span className="inline-flex items-center text-zinc-800 dark:text-zinc-200 ">
                          {t("subDetail.metersAddons.qty", { qty: addon.quantity })}
                        </span>
                      </div>

                      <div className="flex items-center gap-10">

                        <button
                          type="button"
                          onClick={() => setEditingAddonId(isEditing ? null : addon.productId)}
                          className={`p-2.5 rounded-lg transition-all border ${isEditing
                            ? "text-zinc-955 dark:text-white border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-900"
                            : "text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 border-zinc-200/50 dark:border-zinc-800/80 hover:bg-zinc-100/50 dark:hover:bg-zinc-900/50"
                            }`}
                          title={t("subDetail.metersAddons.adjustSeats")}
                        >
                          <Sliders className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Customization panel */}
                    <AnimatePresence initial={false}>
                      {isEditing && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <div className="mt-4 p-5 border border-zinc-200 dark:border-zinc-800 rounded-xl space-y-5  sm: text-left">
                            <div className="flex items-center justify-between border-b border-zinc-200/30 dark:border-white/[0.03] pb-2.5">
                              <span className="  u text-zinc-500 dark:text-zinc-400">
                                {t("subDetail.metersAddons.adjustTitle")}
                              </span>
                              <span className="text-zinc-600 dark:text-zinc-400  font-medium">
                                {t("subDetail.metersAddons.currentQty", { qty: addon.quantity })}
                              </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                              {/* Quantity Controls */}
                              <div className="space-y-2 text-left">
                                <span className="   text-zinc-500 dark:text-zinc-500 block">{t("subDetail.metersAddons.quantity")}</span>
                                <div className="flex items-center border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-hidden bg-white dark:bg-zinc-950/80 max-w-[160px] ">
                                  <button
                                    type="button"
                                    onClick={() => setNewQuantity(Math.max(0, newQuantity - 1))}
                                    className="px-3 py-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-all focus:outline-none border-r border-zinc-150 dark:border-zinc-800"
                                  >
                                    <Minus className="w-3.5 h-3.5" />
                                  </button>
                                  <input
                                    type="number"
                                    value={newQuantity}
                                    onChange={(e) => {
                                      const val = parseInt(e.target.value);
                                      if (!isNaN(val) && val >= 0) setNewQuantity(val);
                                    }}
                                    className="w-20 pl-4 text-center bg-transparent focus:outline-none text-zinc-900 dark:text-zinc-100  border-0 "
                                  />
                                  <button
                                    type="button"
                                    onClick={() => setNewQuantity(newQuantity + 1)}
                                    className="px-3 py-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-all focus:outline-none border-l border-zinc-150 dark:border-zinc-800"
                                  >
                                    <Plus className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>

                              {/* Proration Selector */}
                              <div className="space-y-2 text-left">
                                <span className="   text-zinc-500 dark:text-zinc-500 block">{t("subDetail.metersAddons.billingProration")}</span>
                                <Select
                                  options={PRORATION_OPTIONS.map((opt) => ({
                                    value: opt.value,
                                    label: t(`subDetail.proration.${opt.value}`),
                                  }))}
                                  value={prorationType}
                                  onChange={(val) => setProrationType(val)}
                                  searchable={false}
                                  className="w-full  rounded-lg"
                                />
                              </div>
                            </div>

                            {/* Warnings & Notices */}
                            {newQuantity < addon.quantity && (
                              <div className="p-3.5 bg-amber-500/[0.01] border border-amber-500/20 text-amber-850 dark:text-amber-300 rounded-lg flex items-start gap-3">
                                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-amber-500 animate-pulse" />
                                <div className="space-y-1">
                                  <p className="font-semibold  text-amber-700 dark:text-amber-450">{t("subDetail.metersAddons.reducingWarning", { count: addon.quantity - newQuantity })}</p>
                                  <p className=" text-zinc-500 dark:text-zinc-400 leading-relaxed">
                                    {t("subDetail.metersAddons.lifoWarning")}
                                  </p>
                                </div>
                              </div>
                            )}

                            {/* Action Buttons */}
                            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-zinc-200/30 dark:border-white/[0.03]">
                              <button
                                type="button"
                                onClick={() => setEditingAddonId(null)}
                                disabled={isSubmitting}
                                className="px-3.5 py-2 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-lg hover:bg-zinc-100/50 dark:hover:bg-white/5 transition-all  font-semibold "
                              >
                                {t("subDetail.metersAddons.cancel")}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAdjustSeats(addon.productId)}
                                disabled={isSubmitting || newQuantity === addon.quantity}
                                className="px-3.5 py-2 bg-zinc-950 dark:bg-white hover:bg-zinc-900 dark:hover:bg-zinc-100 text-white dark:text-zinc-950 rounded-lg transition-all   disabled:opacity-50 flex items-center gap-1.5 "
                              >
                                {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                                {t("subDetail.metersAddons.updateSeats")}
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-10 text-center text-zinc-400 dark:text-zinc-500 italic w-full border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl bg-transparent">
              {t("subDetail.metersAddons.noAddons")}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

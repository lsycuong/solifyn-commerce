"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink, ChevronLeft } from "lucide-react";
import SettingsTabs from "../shared/settings-tabs.client";
import { useUser } from "@/context/UserContext";
import { createUpgradeCheckout } from "@/app/actions/checkout";
import { SolifynCheckout } from "@solifyn/checkout/react";
import { useTheme } from "next-themes";
import PlansGrid, { PlanType } from "./plans-grid.client";
import BillingHistory from "./billing-history.client";
import { fetchMe } from "../../services/settings";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

interface BillingSettingsClientProps {
  locale: string;
  initialData: {
    user: any;
    billingHistory: any[];
    plans: PlanType[];
  };
}

export default function BillingSettingsClient({ initialData }: BillingSettingsClientProps) {
  const t = useTranslations("BillingSettings");
  const { user, activeBusinessId, isLive, refreshUser } = useUser();
  const { resolvedTheme } = useTheme();
  const [checkoutPlanId, setCheckoutPlanId] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [loadingUpgrade, setLoadingUpgrade] = useState<string | null>(null);

  const { data: profile } = useQuery({
    queryKey: ["me"],
    queryFn: fetchMe,
    initialData: initialData.user,
    staleTime: 30_000,
  });

  const plans = initialData.plans;
  const activePlanId = profile?.plan || user?.plan || "STARTER";
  const activePlan = plans.find((p) => p.id === activePlanId) || plans[0];

  const handleUpgrade = async (plan: PlanType) => {
    if (!activeBusinessId) {
      toast.error(t("businessRequired"));
      return;
    }
    setLoadingUpgrade(plan.id);
    try {
      const res = await createUpgradeCheckout(
        plan.id,
        isLive,
        profile?.email || user?.email,
        activeBusinessId,
      );
      if (res.error) {
        toast.error(res.error);
      } else if (res.session_id || res.whopSessionId) {
        setSessionId(res.session_id || res.whopSessionId || null);
        setCheckoutPlanId(plan.id);
        setCheckoutUrl(res.checkout_url || null);
      } else {
        toast.error(t("upgradeError"));
      }
    } catch (e: any) {
      console.error(e);
      toast.error(t("upgradeErrorGeneric"));
    } finally {
      setLoadingUpgrade(null);
    }
  };

  return (
    <div className="max-w-8xl mx-auto space-y-8 pb-20 pt-6 ">
      <SettingsTabs />

      {/* Page header */}
      <div className="space-y-1">
        <h1 className="text-xl  tracking-tight text-zinc-900 dark:text-zinc-200">
          {t("title")}
        </h1>
        <p className=" text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">
          {t("subtitle")}
        </p>
      </div>

      {/* Current plan summary strip */}
      {activePlan && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-4 rounded-xl border border-zinc-200 dark:border-zinc-800">
          <div className="space-y-0.5">
            <p className="   text-zinc-400">
              {t("currentPlan")}
            </p>
            <p className="text-base  text-zinc-900 dark:text-zinc-200">
              {activePlan.name}
              <span className="ml-2  text-zinc-400 dark:text-zinc-600 dark:text-zinc-400 ">
                {activePlan.price === 0 ? t("free") : `$${activePlan.price} ${t("perMonth")}`}
              </span>
            </p>
            <p className=" text-zinc-600 dark:text-zinc-400">
              {(activePlan.feePercent * 100).toFixed(1)}% + ${activePlan.feeFlat.toFixed(2)} {t("perCheckout")}
            </p>
          </div>
          <div className="flex items-center gap-3  text-zinc-600 dark:text-zinc-400 divide-x divide-zinc-200 dark:divide-zinc-700">
            <span className="pr-3">
              <span className="block    text-zinc-400 mb-0.5">{t("transactionFee")}</span>
              <span className=" text-zinc-900 dark:text-zinc-200 tabular-nums">
                {(activePlan.feePercent * 100).toFixed(1)}%
              </span>
            </span>
            <span className="pl-3">
              <span className="block    text-zinc-400 mb-0.5">{t("flatFee")}</span>
              <span className=" text-zinc-900 dark:text-zinc-200 tabular-nums">
                ${activePlan.feeFlat.toFixed(2)}
              </span>
            </span>
          </div>
        </div>
      )}

      {/* Plans comparison */}
      <section className="space-y-3">
        <h2 className="text-sm mb-4.5 font-medium text-zinc-700 dark:text-zinc-300">{t("availablePlans")}</h2>
        <PlansGrid
          plans={plans}
          activePlanId={activePlanId}
          onUpgrade={handleUpgrade}
          loadingUpgrade={loadingUpgrade}
        />
      </section>

      {/* Billing history */}
      <section className="space-y-3">
        <BillingHistory history={initialData.billingHistory} />
      </section>

      {/* Upgrade checkout modal */}
      {sessionId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto animate-fade-in">
          <div className="relative w-full max-w-5xl bg-white dark:bg-[#09090b] rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden flex flex-col my-auto h-auto max-h-none md:max-h-[90vh]">

            {/* Top Bar inside layout - Split into 2 columns on desktop */}
            <div className="flex flex-col md:flex-row shrink-0 border-b border-zinc-100 dark:border-zinc-900">
              {/* Left half top bar */}
              <div className="w-full md:w-1/2 px-6 py-3 bg-zinc-50/20 dark:bg-zinc-900/5 md:border-r border-zinc-100 dark:border-zinc-900 flex items-center justify-between md:justify-start">
                <button
                  onClick={() => { setSessionId(null); setCheckoutPlanId(null); setCheckoutUrl(null); }}
                  className="flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Back
                </button>
                {checkoutUrl && (
                  <div className="block md:hidden">
                    <a
                      href={checkoutUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-650 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200 transition-all active:scale-[0.98]"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Checkout page
                    </a>
                  </div>
                )}
              </div>

              {/* Right half top bar (visible on desktop) */}
              <div className="hidden md:flex md:w-1/2 px-6 py-3 bg-white dark:bg-[#1A1A1A] items-center justify-end">
                {checkoutUrl && (
                  <a
                    href={checkoutUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-650 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200 transition-all active:scale-[0.98]"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Checkout page
                  </a>
                )}
              </div>
            </div>

            {/* Modal Content - 2 Columns */}
            <div className="flex flex-col md:flex-row flex-1 overflow-visible md:overflow-hidden">
              {/* Left Column: Plan Details */}
              {(() => {
                const plan = plans.find((p) => p.id === checkoutPlanId);
                if (!plan) return null;
                return (
                  <div className="w-full md:w-1/2 p-6 md:p-8 bg-zinc-50/20 dark:bg-zinc-900/5 border-b md:border-b-0 md:border-r border-zinc-100 dark:border-zinc-900 space-y-6 overflow-visible md:overflow-y-auto">
                    <div>
                      <span className="text-zinc-600 dark:text-zinc-300">
                        {plan.name} Plan
                      </span>
                      <div className="flex items-baseline gap-1.5 mt-2">
                        <span className="text-3xl tracking-tight text-zinc-900 dark:text-zinc-100">
                          ${plan.price}
                        </span>
                        <span className=" text-zinc-500 dark:text-zinc-400">/ month</span>
                      </div>
                    </div>

                    {/* Transaction Fees Details */}
                    <div className="py-4 border-t border-b border-zinc-100 dark:border-zinc-900 space-y-2">
                      <div className="flex justify-between  text-zinc-600 dark:text-zinc-300">
                        <span>Transaction Fee</span>
                        <span className=" text-zinc-900 dark:text-zinc-200 tabular-nums">
                          {(plan.feePercent * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="flex justify-between  text-zinc-600 dark:text-zinc-300">
                        <span>Flat Fee</span>
                        <span className=" text-zinc-900 dark:text-zinc-200 tabular-nums">
                          ${plan.feeFlat.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    {/* Features checklist */}
                    <div className="space-y-3">
                      <h5 className="   text-zinc-600 dark:text-zinc-300">
                        Features
                      </h5>
                      <ul className="space-y-2.5">
                        {plan.features.map((feature, idx) => (
                          <li key={idx} className="flex items-start gap-2  text-zinc-600 dark:text-zinc-300">
                            <span className="text-zinc-400 dark:text-zinc-600 select-none">•</span>
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })()}

              {/* Right Column: Checkout Form Embed */}
              <div className="w-full md:w-1/2 p-6 md:p-8 overflow-visible md:overflow-y-auto bg-white dark:bg-[#1A1A1A]">
                <SolifynCheckout
                  key={resolvedTheme}
                  sessionId={sessionId}
                  theme={resolvedTheme === 'dark' ? 'dark' : 'light'}
                  environment={isLive ? "production" : "sandbox"}
                  embedBaseUrl={process.env.NEXT_PUBLIC_SOLIFYN_EMBED_URL || 'https://app.solifyn.com'}
                  prefill={{
                    email: profile?.email || user?.email,
                    address: {
                      name: `${profile?.firstName || user?.firstName || ""} ${profile?.lastName || user?.lastName || ""}`.trim() || "Merchant",
                    },
                  }}
                  returnUrl={typeof window !== "undefined" ? window.location.href : "/"}
                  onComplete={async () => {
                    toast.success(t("upgradeSuccess"));
                    setSessionId(null);
                    setCheckoutPlanId(null);
                    setCheckoutUrl(null);
                    await refreshUser(true);
                    window.location.reload();
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

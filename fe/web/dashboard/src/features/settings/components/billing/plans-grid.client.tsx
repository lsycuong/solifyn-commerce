"use client";

import { Check, Loader2, ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

export interface PlanType {
  id: string;
  name: string;
  badge: string;
  price: number;
  feePercent: number;
  feeFlat: number;
  // NOTE: whopProductId intentionally absent — resolved server-side via POST /billing/upgrade
  features: string[];
}

interface PlansGridProps {
  plans: PlanType[];
  activePlanId: string;
  onUpgrade: (plan: PlanType) => void;
  loadingUpgrade: string | null;
}

export default function PlansGrid({ plans, activePlanId, onUpgrade, loadingUpgrade }: PlansGridProps) {
  const t = useTranslations("BillingSettings");

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
      {plans.filter((plan) => plan.id !== "BUSINESS").map((plan) => {
        const isActive = activePlanId === plan.id;

        return (
          <div
            key={plan.id}
            className={`relative flex flex-col rounded-xl border p-6 transition-all duration-200 ${isActive
              ? "border-zinc-400 dark:border-zinc-500 "
              : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
              }`}
          >
            {/* Active indicator */}
            {isActive && (
              <div className="absolute top-0 right-5 -translate-y-1/2 flex items-center gap-1 bg-zinc-900 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-900 text-[10px] font-semibold  px-2.5 py-1 rounded-full">
                {t("activePlanLabel")}
              </div>
            )}

            <div className="space-y-5 flex-1">
              {/* Header */}
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-200 mt-0.5">
                    {plan.name}
                  </h3>
                </div>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-200">
                  ${plan.price}
                </span>
                <span className="text-sm text-zinc-400">{t("perMonth")}</span>
              </div>

              {/* Fees */}
              <div className="space-y-1.5 py-4 border-t border-b border-zinc-100 dark:border-zinc-800/70">
                <div className="flex justify-between text-[13px]">
                  <span className="text-zinc-600 dark:text-zinc-400 ">{t("transactionFeeLabel")}</span>
                  <span className="font-medium text-zinc-900 dark:text-zinc-200 tabular-nums">
                    {(plan.feePercent * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="flex justify-between text-[13px]">
                  <span className="text-zinc-600 dark:text-zinc-400 ">{t("flatFeeLabel")}</span>
                  <span className="font-medium text-zinc-900 dark:text-zinc-200 tabular-nums">
                    ${plan.feeFlat.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Features */}
              <ul className="space-y-2.5">
                {plan.features.map((feature, idx) => {
                  const translatedFeature = t(`plans.${plan.id}.features.${idx}`, { defaultValue: feature });
                  return (
                    <li key={idx} className="flex items-start gap-2 text-[13px] text-zinc-600 dark:text-zinc-400">
                      <Check className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-600 dark:text-zinc-400 shrink-0 mt-0.5" />
                      <span>{translatedFeature}</span>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* CTA */}
            <div className="pt-5 mt-5 border-t border-zinc-100 dark:border-zinc-800/70">
              {isActive ? (
                <div className="w-full py-2 text-center text-[13px] text-zinc-400 dark:text-zinc-600 font-medium">
                  {t("currentPlanLabel")}
                </div>
              ) : plan.price === 0 ? (
                <div className="w-full py-2 text-center text-[13px] text-zinc-400 dark:text-zinc-600 font-medium">
                  {t("defaultPlanLabel")}
                </div>
              ) : (
                <button
                  onClick={() => onUpgrade(plan)}
                  disabled={!!loadingUpgrade}
                  className="w-full py-2.5 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-200 dark:hover:bg-zinc-200 text-zinc-200 dark:text-zinc-900 font-medium text-[13px] transition-all flex items-center justify-center gap-1.5 active:scale-[0.98] disabled:opacity-60"
                >
                  {loadingUpgrade === plan.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      {t("upgradeTo", { name: plan.name })} <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

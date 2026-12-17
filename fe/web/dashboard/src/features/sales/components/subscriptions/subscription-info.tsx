"use client";

import { ISubscription, IPayment } from "@/features/sales/types/subscription";
import { useTranslations } from "next-intl";
import { ShieldCheck } from "lucide-react";

interface SubscriptionInfoProps {
  subscription: ISubscription;
  latestPayment?: IPayment;
}

export function SubscriptionInfo({
  subscription,
  latestPayment,
}: SubscriptionInfoProps) {
  const t = useTranslations("Customers");
  return (
    <div className="space-y-6">
      {/* Billing Information Card */}
      <div className="p-6 border border-zinc-200 dark:border-zinc-800 rounded-xl flex flex-col md:flex-row md:items-start justify-between gap-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-y-6 gap-x-10 w-full text-left">
          <div className="space-y-2">
            <span className=" text-zinc-400 dark:text-zinc-500 ">{t("subDetail.info.customerName")}</span>
            <span className="mt-5 text-zinc-900 dark:text-zinc-100 block truncate">{subscription.user?.name || "Lê Sỹ Cường"}</span>
          </div>
          <div className="space-y-2">
            <span className=" text-zinc-400 dark:text-zinc-500 ">{t("subDetail.info.emailAddress")}</span>
            <span className="mt-5 text-zinc-900 dark:text-zinc-100 block select-all truncate">{subscription.user?.email || "lesycuong692003@gmail.com"}</span>
          </div>
          <div className="space-y-2">
            <span className=" text-zinc-400 dark:text-zinc-500 ">{t("subDetail.info.phoneNumber")}</span>
            <span className="mt-5 text-zinc-900 dark:text-zinc-100 block">{subscription.user?.phone_number || "+84865811722"}</span>
          </div>
          <div className="space-y-2">
            <span className=" text-zinc-400 dark:text-zinc-500 ">{t("subDetail.info.billingAddress")}</span>
            <div className="mt-5 text-zinc-900 dark:text-zinc-100 block leading-relaxed">
              {latestPayment?.billingAddress ? (
                <div className="space-y-0.5">
                  <span className="block">{latestPayment.billingAddress.line1}</span>
                  {latestPayment.billingAddress.line2 && (
                    <span className="block   text-zinc-500 dark:text-zinc-400">{latestPayment.billingAddress.line2}</span>
                  )}
                  <span className="block  text-zinc-400 dark:text-zinc-500 ">
                    {[
                      latestPayment.billingAddress.city,
                      latestPayment.billingAddress.state,
                      latestPayment.billingAddress.postal_code,
                      latestPayment.billingAddress.country
                    ].filter(Boolean).join(", ")}
                  </span>
                </div>
              ) : (
                <span className="text-zinc-400 dark:text-zinc-500  italic">{t("subDetail.info.noAddress")}</span>
              )}
            </div>
          </div>
          <div className="space-y-2 flex flex-col">
            <span className=" text-zinc-400 dark:text-zinc-500 ">{t("subDetail.info.licenseKey")}</span>
            <span className="inline-flex items-center gap-1.5 border border-zinc-200/80 dark:border-zinc-800/80 px-2.5 py-1 rounded-lg text-zinc-800 dark:text-zinc-200 select-all block w-fit mt-2">
              {subscription.license_key || t("subDetail.info.noLicense")}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

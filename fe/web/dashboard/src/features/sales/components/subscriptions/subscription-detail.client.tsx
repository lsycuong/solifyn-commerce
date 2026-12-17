"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { apiFetch } from "@/lib/api";
import { BackButton } from "@/components/ui/BackButton";
import { ISubscriptionDetailResponse } from "@/features/sales/types/subscription";
import { SubscriptionSummary } from "./subscription-summary";
import { SubscriptionInfo } from "./subscription-info";
import { SubscriptionMetersAddons } from "./subscription-meters-addons";
import { SubscriptionPayments } from "./subscription-payments";

function SubscriptionDetailSkeleton() {
  return (
    <div className="max-w-8xl mx-auto pb-20 pt-4 space-y-10 px-4 lg:px-6 animate-in fade-in duration-500">
      {/* Top Header Navigation */}
      <div className="flex items-center gap-4">
        <div className="w-9 h-9 rounded-lg bg-zinc-200 dark:bg-zinc-800/80 animate-pulse" />
        <div className="space-y-2">
          <div className="w-48 h-6 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-md" />
          <div className="w-32 h-4 bg-zinc-100 dark:bg-zinc-800/50 animate-pulse rounded-md" />
        </div>
      </div>

      {/* Subscription Details Section */}
      <div className="space-y-3">
        <div className="w-36 h-4 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-md" />
        <div className="w-full h-40 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-2xl animate-pulse" />
      </div>

      {/* Customer & Billing Details Section */}
      <div className="space-y-3">
        <div className="w-36 h-4 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-md" />
        <div className="w-full h-48 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-2xl animate-pulse" />
      </div>

      {/* Related Invoices Section */}
      <div className="space-y-8">
        <div className="border-b border-zinc-200 dark:border-white/10 flex items-center pb-2.5">
          <div className="w-32 h-5 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-md" />
        </div>
        <div className="w-full h-64 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-2xl animate-pulse" />
      </div>
    </div>
  );
}

export default function SubscriptionDetailClient({ subscriptionId }: { subscriptionId: string }) {
  const t = useTranslations("Customers");
  const { data, isLoading, refetch } = useQuery<ISubscriptionDetailResponse>({
    queryKey: ["sales", "subscriptions", subscriptionId],
    queryFn: () => apiFetch(`/subscriptions/${subscriptionId}`),
  });

  if (isLoading) {
    return <SubscriptionDetailSkeleton />;
  }

  if (!data || !data.subscription) {
    return (
      <div className="p-8 text-center max-w-xl mx-auto space-y-4 pt-20">
        <h2 className="text-lg font-semibold text-zinc-955 dark:text-zinc-200">{t("subDetail.notFoundTitle")}</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          {t("subDetail.notFoundDesc")}
        </p>
        <div className="flex justify-center pt-2">
          <BackButton fallbackUrl="/sales/subscriptions" />
        </div>
      </div>
    );
  }

  const { subscription, payments = [], product } = data;
  const latestPayment = payments?.[0];

  return (
    <div className="space-y-10 pb-20 pt-4 max-w-8xl mx-auto px-4 lg:px-6">
      {/* Top Header Navigation */}
      <div className="flex items-center gap-4">
        <BackButton
          fallbackUrl="/sales/subscriptions"
          className="w-9 h-9 rounded-lg bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-white/10 flex items-center justify-center text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200 transition-all"
        />
        <div className="space-y-0.5">
          <h1 className="text-xl font-semibold text-zinc-955 dark:text-zinc-200 tracking-tight">
            {t("subDetail.title")}
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">{t("subDetail.idLabel", { id: subscriptionId })}</p>
        </div>
      </div>

      {/* Subscription Details Section */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t("subDetail.sectionDetails")}</h3>
        <SubscriptionSummary subscription={subscription} refetch={refetch} />
      </div>

      {/* Customer & Billing Details Section */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t("subDetail.sectionBilling")}</h3>
        <SubscriptionInfo
          subscription={subscription}
          latestPayment={latestPayment}
        />
      </div>

      <SubscriptionMetersAddons
        subscription={subscription}
        latestPayment={latestPayment}
        product={product}
        purchasedAddons={data.purchasedAddons}
        refetch={refetch}
      />

      {/* Related Invoices Section */}
      <div className="space-y-8">
        <div className="border-b border-zinc-200 dark:border-white/10 flex items-center">
          <div className="border-b-2 border-emerald-500 pb-2.5 px-1">
            <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t("subDetail.paymentHistory")}</span>
          </div>
        </div>
        <SubscriptionPayments payments={payments} />
      </div>
    </div>
  );
}

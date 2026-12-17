import React, { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { PartnerDashboardServer } from "@/features/partner/components/partner-dashboard.server";
import { PartnerDashboardSkeleton } from "@/features/partner/components/partner-dashboard-skeleton";

export async function generateMetadata() {
  return {
    title: "Partner | Solifyn",
  };
}

export default async function PartnerPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="pb-20 pt-6 max-w-8xl mx-auto">
      <Suspense fallback={<PartnerDashboardSkeleton />}>
        <PartnerDashboardServer />
      </Suspense>
    </div>
  );
}

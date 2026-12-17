import { Suspense } from "react";
import BillingSettings from "@/features/settings/components/billing/billing-settings.server";
import { BusinessSettingsSkeleton } from "@/features/settings/skeletons/business-skeleton";

export async function generateMetadata() {
  return {
    title: "Plans & Billing | Solifyn",
    description: "Manage your business pricing tier, platform subscription, and checkout commission rates."
  };
}

export default async function BillingSettingsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  
  return (
    <Suspense fallback={<BusinessSettingsSkeleton />}>
      <BillingSettings locale={locale} />
    </Suspense>
  );
}

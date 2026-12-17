import { Suspense } from "react";
import SubscriptionDetailClient from "@/features/sales/components/subscriptions/subscription-detail.client";
import { TableSkeleton } from "@/components/ui/Skeleton";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return {
    title: `Subscription Detail: ${id} | Sales`,
    description: "Detailed subscription metrics, active meters, addons configuration and payment invoice records."
  };
}

export default async function SubscriptionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <Suspense fallback={<TableSkeleton rows={10} cols={8} />}>
      <SubscriptionDetailClient subscriptionId={id} />
    </Suspense>
  );
}

import { Suspense } from "react";
import { RefundRequestsListServer } from "@/features/transactions/components/refund-requests/refund-requests-list.server";
import { TableSkeleton } from "@/components/ui/Skeleton";

export async function generateMetadata() {
  return {
    title: "Refund Requests",
    description: "Manage customer submitted refund claims."
  };
}

export default async function RefundRequestsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  
  return (
    <Suspense fallback={<TableSkeleton rows={10} cols={5} />}>
      <RefundRequestsListServer locale={locale} />
    </Suspense>
  );
}

import { Suspense } from "react";
import { AddonsList } from "@/features/products/components/addons/addons-list.server";
import LiveModeGuard from "@/components/auth/LiveModeGuard";
import { TableSkeleton } from "@/components/ui/Skeleton";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return {
    title: `Subscription Add-ons | Products`,
    description: "Link and configure products as subscription add-ons and seat upgrades."
  };
}

export default async function AddonsPage() {
  return (
    <LiveModeGuard>
      <div className="space-y-8 pb-20 pt-6 max-w-8xl mx-auto">
        <Suspense fallback={<TableSkeleton rows={6} cols={5} />}>
          <AddonsList />
        </Suspense>
      </div>
    </LiveModeGuard>
  );
}

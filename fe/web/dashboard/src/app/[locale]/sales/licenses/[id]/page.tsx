import { Suspense } from "react";
import { LicenseDetailServer } from "@/features/sales/components/licenses/license-detail.server";
import { LicenseDetailSkeleton } from "@/features/sales/components/licenses/license-detail.skeleton";

export default async function LicenseDetailPage({ 
    params 
}: { 
    params: Promise<{ id: string, locale: string }> 
}) {
    const { id, locale } = await params;
    
    return (
        <Suspense fallback={<LicenseDetailSkeleton />}>
            <LicenseDetailServer id={id} locale={locale} />
        </Suspense>
    );
}

import { Suspense } from "react";
import { CustomerDetailServer } from "@/features/sales/components/customers/customer-detail.server";
import { CustomerDetailSkeleton } from "@/features/sales/components/customers/customer-detail.skeleton";

export default async function CustomerDetailPage({ 
    params 
}: { 
    params: Promise<{ customer_id: string, locale: string }> 
}) {
    const { customer_id } = await params;
    
    return (
        <Suspense fallback={<CustomerDetailSkeleton />}>
            <CustomerDetailServer customerId={customer_id} />
        </Suspense>
    );
}

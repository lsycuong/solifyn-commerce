import { Suspense } from "react";
import { PaymentDetailServer } from "@/features/transactions/components/payments/payment-detail.server";
import { PaymentDetailSkeleton } from "@/features/transactions/components/payments/payment-detail.skeleton";

export default async function PaymentDetailPage({ 
    params 
}: { 
    params: Promise<{ id: string }> 
}) {
    const { id } = await params;
    
    return (
        <Suspense fallback={<PaymentDetailSkeleton />}>
            <PaymentDetailServer id={id} />
        </Suspense>
    );
}

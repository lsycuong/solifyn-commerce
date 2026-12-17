import { Suspense } from "react";
import { PaymentPrintServer } from "@/features/transactions/components/payments/payment-print.server";

export default async function PaymentPrintPage({
    params
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = await params;

    return (
        <Suspense fallback={
            <div className="flex flex-col items-center justify-center min-h-screen gap-4 bg-white">
                <div className="w-8 h-8 border-2 border-zinc-200 border-t-zinc-950 rounded-full animate-spin" />
                <p className="text-zinc-600 dark:text-zinc-300  animate-pulse">Preparing document...</p>
            </div>
        }>
            <PaymentPrintServer id={id} />
        </Suspense>
    );
}

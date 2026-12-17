import { apiFetch } from "@/lib/api-server";
import { PaymentDetailClient } from "./payment-detail.client";

interface PaymentDetailServerProps {
    id: string;
}

export async function PaymentDetailServer({ id }: PaymentDetailServerProps) {
    try {
        // Use api-server.ts which has self-healing fallback for 403s caused by
        // stale/missing business-ID cookies (race condition during live↔test mode switch).
        const [paymentData, ledgerData] = await Promise.all([
            apiFetch(`/payments/${id}`),
            apiFetch(`/payments/${id}/ledger`).catch(() => ({ items: [] }))
        ]);

        return (
            <PaymentDetailClient
                id={id}
                initialPayment={paymentData}
                initialLedger={ledgerData?.items || []}
            />
        );
    } catch (error: any) {
        // Only show forbidden screen for genuine permission errors (payment belongs to
        // a different business). Race-condition 403s (missing businessId cookie) are
        // already recovered by api-server.ts self-healing before reaching this catch.
        if (error.status === 403) {
            return (
                <PaymentDetailClient
                    id={id}
                    initialPayment={null as any}
                    initialLedger={[]}
                    forbidden={true}
                />
            );
        }

        console.error("Failed to fetch payment details:", error);
        return (
            <div className="py-20 text-center">
                <h2 className="text-lg text-red-500">Failed to load transaction details</h2>
                <p className="text-zinc-600 dark:text-zinc-400">Please try again later.</p>
            </div>
        );
    }
}

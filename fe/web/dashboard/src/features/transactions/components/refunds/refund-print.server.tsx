import { TransactionsService } from "../../services/transactions.service";
import { RefundPrintClient } from "./refund-print.client";

interface RefundPrintServerProps {
    id: string;
}

export async function RefundPrintServer({ id }: RefundPrintServerProps) {
    try {
        const refundData = await TransactionsService.getRefundDetails(id);

        return (
            <RefundPrintClient
                id={id}
                initialRefund={refundData}
            />
        );
    } catch (error: any) {
        if (error.status === 403) {
            return (
                <RefundPrintClient
                    id={id}
                    initialRefund={null as any}
                    forbidden={true}
                />
            );
        }

        console.error("Failed to fetch refund details for print:", error);
        return (
            <div className="flex flex-col items-center justify-center min-h-screen gap-4 bg-white">
                <h2 className="text-lg  text-red-500">Failed to load refund receipt</h2>
                <p className="text-zinc-600 dark:text-zinc-400 ">Please try again later.</p>
            </div>
        );
    }
}

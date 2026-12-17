import { TransactionsService } from "../../services/transactions.service";
import { PaymentPrintClient } from "./payment-print.client";

interface PaymentPrintServerProps {
    id: string;
}

export async function PaymentPrintServer({ id }: PaymentPrintServerProps) {
    try {
        const paymentData = await TransactionsService.getPaymentDetails(id);

        return (
            <PaymentPrintClient
                id={id}
                initialPayment={paymentData}
            />
        );
    } catch (error: any) {
        if (error.status === 403) {
            return (
                <PaymentPrintClient
                    id={id}
                    initialPayment={null as any}
                    forbidden={true}
                />
            );
        }

        console.error("Failed to fetch payment details for print:", error);
        return (
            <div className="flex flex-col items-center justify-center min-h-screen gap-4 bg-white">
                <h2 className="text-lg  text-red-500">Failed to load invoice</h2>
                <p className="text-zinc-600 dark:text-zinc-400 ">Please try again later.</p>
            </div>
        );
    }
}

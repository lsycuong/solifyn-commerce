import { Suspense } from "react";
import { SalesService } from "../../services/sales.service";
import { CustomerDetailClient } from "./customer-detail.client";
import { Skeleton } from "@/components/ui/Skeleton";

interface CustomerDetailServerProps {
    customerId: string;
}

export async function CustomerDetailServer({ customerId }: CustomerDetailServerProps) {
    try {
        const initialData = await SalesService.getCustomerDetails(customerId);

        return (
            <CustomerDetailClient
                customerId={customerId}
                initialData={initialData}
            />
        );
    } catch (error) {
        console.error("Failed to fetch customer details:", error);
        return (
            <div className="py-20 text-center">
                <h2 className="text-lg  text-red-500">Failed to load customer details</h2>
                <p className="text-zinc-600 dark:text-zinc-400 ">Please try again later.</p>
            </div>
        );
    }
}

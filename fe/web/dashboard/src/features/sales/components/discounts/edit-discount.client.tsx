"use client";

import { useQuery } from "@tanstack/react-query";
import DiscountForm from "@/features/sales/components/discounts/discount-form.client";
import { Loader2 } from "lucide-react";
import { SalesService } from "../../services/sales.service";
import { IDiscount } from "../../types/discount";

interface EditDiscountClientProps {
    discountId: string;
    initialData: IDiscount;
}

export function EditDiscountClient({ discountId, initialData }: EditDiscountClientProps) {
    const { data: discount, isLoading } = useQuery({
        queryKey: ['sales', 'discounts', discountId],
        queryFn: () => SalesService.getDiscountDetails(discountId),
        initialData,
    });

    if (isLoading && !discount) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
                <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
                <p className="text-zinc-600 dark:text-zinc-300  animate-pulse">Loading discount details...</p>
            </div>
        );
    }

    if (!discount) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
                <p className="text-zinc-600 dark:text-zinc-300 ">Discount not found or you don't have access.</p>
            </div>
        );
    }

    return <DiscountForm initialData={discount} isEdit={true} />;
}

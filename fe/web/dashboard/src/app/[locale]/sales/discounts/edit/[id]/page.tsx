import { Suspense } from "react";
import { EditDiscountServer } from "@/features/sales/components/discounts/edit-discount.server";
import { DiscountFormSkeleton } from "@/features/sales/components/discounts/discount-form.skeleton";

export const metadata = {
    title: "Edit Discount | Solifyn Payments",
    description: "Update your promotional code details.",
};

export default async function EditDiscountPage({ 
    params 
}: { 
    params: Promise<{ id: string }> 
}) {
    const { id } = await params;
    
    return (
        <Suspense fallback={<DiscountFormSkeleton />}>
            <EditDiscountServer id={id} />
        </Suspense>
    );
}


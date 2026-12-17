import { SalesService } from "../../services/sales.service";
import { EditDiscountClient } from "./edit-discount.client";

interface EditDiscountServerProps {
    id: string;
}

export async function EditDiscountServer({ id }: EditDiscountServerProps) {
    try {
        const initialData = await SalesService.getDiscountDetails(id);

        return (
            <EditDiscountClient
                discountId={id}
                initialData={initialData}
            />
        );
    } catch (error) {
        console.error("Failed to fetch discount details:", error);
        return (
            <div className="py-20 text-center">
                <h2 className="text-lg  text-red-500">Failed to load discount details</h2>
                <p className="text-zinc-600 dark:text-zinc-400 ">Please try again later.</p>
            </div>
        );
    }
}

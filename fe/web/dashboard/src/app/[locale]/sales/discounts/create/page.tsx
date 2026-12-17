import { Metadata } from "next";
import { CreateDiscountClient } from "@/features/sales/components/discounts/create-discount.client";

export const metadata: Metadata = {
    title: "Create Discount | Solifyn Payments",
    description: "Create a new promotional code for your store.",
};

export default function CreateDiscountPage() {
    return <CreateDiscountClient />;
}


import { SalesService } from "../../services/sales.service";
import { LicenseDetailClient } from "./license-detail.client";

interface LicenseDetailServerProps {
    id: string;
    locale: string;
}

export async function LicenseDetailServer({ id, locale }: LicenseDetailServerProps) {
    try {
        const initialData = await SalesService.getLicenseDetails(id);

        return (
            <LicenseDetailClient
                id={id}
                initialData={initialData}
                locale={locale}
            />
        );
    } catch (error) {
        console.error("Failed to fetch license details:", error);
        return (
            <div className="py-20 text-center">
                <h2 className="text-lg  text-red-500">Failed to load license details</h2>
                <p className="text-zinc-600 dark:text-zinc-400 ">Please try again later.</p>
            </div>
        );
    }
}

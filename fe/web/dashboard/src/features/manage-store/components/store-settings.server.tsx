import { Suspense } from "react";
import { apiFetch } from "@/lib/api-server";
import { StoreSettingsForm } from "@/features/manage-store/components/settings/store-settings-form.client";
import { Skeleton } from "@/components/ui/Skeleton";

async function getSettingsData() {
    try {
        const [merchant, products] = await Promise.all([
            apiFetch("/user/settings"),
            apiFetch("/products")
        ]);

        return {
            settings: merchant,
            products: products || []
        };
    } catch (error) {
        console.error("Failed to fetch settings data:", error);
        throw error;
    }
}

export async function StorefrontSettings() {
    const data = await getSettingsData();

    return (
        <Suspense fallback={<SettingsSkeleton />}>
            <StoreSettingsForm
                initialSettings={data.settings}
                initialProducts={data.products}
            />
        </Suspense>
    );
}

function SettingsSkeleton() {
    return (
        <div className="max-w-8xl mx-auto space-y-8 pb-20 pt-6 px-4">
            <div className="flex justify-between items-center">
                <div className="space-y-2">
                    <Skeleton className="h-8 w-64" />
                    <Skeleton className="h-4 w-48" />
                </div>
                <Skeleton className="h-10 w-32 rounded-lg" />
            </div>
            <Skeleton className="w-full h-64 rounded-xl" />
            <Skeleton className="w-full h-96 rounded-xl" />
        </div>
    );
}

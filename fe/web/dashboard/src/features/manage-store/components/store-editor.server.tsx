import { Suspense } from "react";
import { apiFetch } from "@/lib/api-server";
import { StorefrontEditorContainer } from "@/features/manage-store/components/store-editor-container.client";
import { Skeleton } from "@/components/ui/Skeleton";

async function getStoreData() {
    try {
        const [theme, posts, settings, products] = await Promise.all([
            apiFetch("/user/my-theme"),
            apiFetch("/community/posts"),
            apiFetch("/user/settings"),
            apiFetch("/products")
        ]);

        return {
            theme,
            posts: posts || [],
            settings,
            products: products || []
        };
    } catch (error) {
        console.error("Failed to fetch store data:", error);
        throw error;
    }
}

export async function StorefrontEditor() {
    const data = await getStoreData();

    return (
        <Suspense fallback={<StoreEditorSkeleton />}>
            <StorefrontEditorContainer initialData={data} />
        </Suspense>
    );
}

function StoreEditorSkeleton() {
    return (
        <div className="flex flex-col h-[calc(100vh-72px)] -mx-8 bg-white dark:bg-zinc-950">
            <div className="h-14 border-b border-zinc-200 dark:border-zinc-800 flex items-center px-6 justify-between">
                <div className="flex items-center gap-4">
                    <Skeleton className="w-9 h-9 rounded-md" />
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-3 w-32" />
                    </div>
                </div>
            </div>
            <Skeleton className="w-full h-64 md:h-100" />
            <div className="max-w-5xl mx-auto w-full px-10 -mt-16 relative z-10">
                <div className="flex gap-6 items-end">
                    <Skeleton className="w-24 h-24 rounded-2xl" />
                    <div className="flex-1 space-y-4 pb-2">
                        <Skeleton className="h-8 w-48" />
                        <Skeleton className="h-4 w-full" />
                    </div>
                </div>
            </div>
        </div>
    );
}

import { getCustomerPortalData } from "@/features/customer-portal/services/customer-portal";
import { CustomerPortalContainer } from "@/features/customer-portal/components/customer-portal-container.server";
import { CustomerPortalLogin } from "@/features/customer-portal/components/customer-portal-login.client";
import { SharedTabId } from "@/features/customer-portal/types";
import { Suspense } from "react";

interface Props {
    params: Promise<{ locale: string; token: string }>;
    searchParams: Promise<{ tab?: string; expiredToken?: string; businessId?: string }>;
}

export default async function CustomerPortalSandboxPage({ params, searchParams }: Props) {
    const { token, locale } = await params;
    const { tab, expiredToken, businessId } = await searchParams;
    const activeTab = (tab as SharedTabId) || "payments";

    if (token === "login") {
        return <CustomerPortalLogin expiredToken={expiredToken} businessId={businessId} forceSandbox={true} />;
    }

    try {
        const data = await getCustomerPortalData(token, businessId, true);

        if (!data) {
            return <CustomerPortalLogin expiredToken={expiredToken || token} businessId={businessId} forceSandbox={true} />;
        }

        // Inject the fallback test mode directly into data so client knows it is test
        (data as any).isFallbackTestMode = true;

        return (
            <Suspense fallback={<CustomerPortalSkeleton />}>
                <CustomerPortalContainer data={data} activeTab={activeTab} token={token} locale={locale} isSandbox={true} />
            </Suspense>
        );
    } catch (error) {
        return <CustomerPortalLogin expiredToken={expiredToken || token} businessId={businessId} forceSandbox={true} />;
    }
}

function CustomerPortalSkeleton() {
    return (
        <div className="min-h-screen bg-white dark:bg-[#0d0d0d] animate-pulse">
            <header className="border-b border-zinc-100 dark:border-zinc-800 h-16 flex items-center">
                <div className="max-w-5xl mx-auto w-full px-6 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded bg-zinc-100 dark:bg-zinc-200/5" />
                        <div className="h-4 w-32 bg-zinc-100 dark:bg-zinc-200/5 rounded" />
                    </div>
                    <div className="w-8 h-8 rounded bg-zinc-100 dark:bg-zinc-200/5" />
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-6 py-12 lg:py-16 space-y-12">
                <div className="space-y-4">
                    <div className="h-8 w-64 bg-zinc-100 dark:bg-zinc-200/5 rounded" />
                    <div className="flex gap-6">
                        <div className="h-4 w-48 bg-zinc-100 dark:bg-zinc-200/5 rounded" />
                        <div className="h-4 w-40 bg-zinc-100 dark:bg-zinc-200/5 rounded" />
                    </div>
                </div>

                <div className="flex gap-8 border-b border-zinc-100 dark:border-zinc-800">
                    <div className="pb-3 w-24 h-8 border-b-2 border-zinc-900 dark:border-white/20" />
                    <div className="pb-3 w-24 h-8 opacity-30" />
                    <div className="pb-3 w-24 h-8 opacity-30" />
                </div>

                <div className="space-y-4 pt-4">
                    <div className="h-[400px] w-full bg-zinc-50 dark:bg-zinc-200/[0.02] border border-zinc-100 dark:border-zinc-800 rounded-xl" />
                </div>
            </main>
        </div>
    );
}

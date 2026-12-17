import { ISharedPortalData, SharedTabId } from "../types";
import { CustomerPortalHeader } from "./customer-portal-header.client";
import { CustomerPortalView } from "./customer-portal-view.client";

interface Props {
    data: ISharedPortalData;
    activeTab: SharedTabId;
    token: string;
    locale: string;
    isSandbox: boolean;
}

export function CustomerPortalContainer({ data, activeTab, token, locale, isSandbox }: Props) {
    return (
        <div className="min-h-screen bg-white dark:bg-[#0d0d0d] text-zinc-900 dark:text-zinc-200 font-sans selection:bg-zinc-900 dark:selection:bg-zinc-200 selection:text-zinc-200 dark:selection:text-black transition-colors duration-300">
            <CustomerPortalHeader 
                business={data.business} 
                businesses={data.businesses} 
                token={token} 
                locale={locale} 
            />

            <main className="max-w-8xl mx-auto px-6 py-12 lg:py-16 lg:px-12">
                <CustomerPortalView data={data} initialTab={activeTab} token={token} locale={locale} isSandbox={isSandbox} />
            </main>
        </div>
    );
}

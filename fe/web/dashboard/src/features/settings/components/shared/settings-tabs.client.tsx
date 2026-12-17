"use client";

import { Link, usePathname } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

const tabs = [
    { id: "business", href: "/settings/business" },
    { id: "billing", href: "/settings/billing" },
    { id: "account", href: "/settings/account" },
    { id: "team", href: "/settings/team" },
    { id: "communication", href: "/settings/communication" },
    { id: "recovery", href: "/settings/recovery" },
];

export default function SettingsTabs() {
    const t = useTranslations('SettingsTabs');
    const pathname = usePathname();

    return (
        <div className="flex items-center gap-1 border-b border-zinc-200 dark:border-white/10 overflow-x-auto no-scrollbar pb-px">
            {tabs.map((tab) => {
                const isActive = pathname === tab.href;
                return (
                    <Link
                        key={tab.id}
                        href={tab.href as any}
                        className={cn(
                            "px-4 py-3 transition-all relative whitespace-nowrap",
                            isActive
                                ? "text-zinc-900 dark:text-zinc-200"
                                : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
                        )}
                    >
                        {t(tab.id)}
                        {isActive && (
                            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-black dark:bg-zinc-200 rounded-full" />
                        )}
                    </Link>
                );
            })}
        </div>
    );
}

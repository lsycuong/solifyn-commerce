"use client";

import { useTranslations } from "next-intl";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useCallback } from "react";

export type TabId = "revenue" | "breakdown" | "retention" | "customers" | "successRate";

interface DashboardTabsProps {
  activeTab: TabId;
  allowedTabs?: TabId[];
}

export function DashboardTabs({ activeTab, allowedTabs }: DashboardTabsProps) {
  const t = useTranslations('Dashboard.tabs');
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set(name, value);
      return params.toString();
    },
    [searchParams]
  );

  const setTab = (tab: TabId) => {
    router.push(pathname + "?" + createQueryString("activeTab", tab), { scroll: false });
  };

  const allTabs = [
    { id: "revenue" as TabId, label: t('revenue') },
    { id: "customers" as TabId, label: t('customers') },
    { id: "breakdown" as TabId, label: t('breakdown') },
    { id: "retention" as TabId, label: t('retention') },
    { id: "successRate" as TabId, label: t('successRate') },
  ];

  const tabs = allowedTabs ? allTabs.filter(tab => allowedTabs.includes(tab.id)) : allTabs;

  return (
    <div className="w-full flex items-center gap-8 border-b border-zinc-200 dark:border-white/10 overflow-x-auto no-scrollbar scroll-smooth pt-2">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => setTab(tab.id as TabId)}
          className={`pb-4 transition-all relative whitespace-nowrap ${activeTab === tab.id
            ? "text-zinc-950 dark:text-zinc-200"
            : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-300"
            }`}
        >
          {tab.label}
          {activeTab === tab.id && (
            <div className="absolute bottom-0 left-0 right-0 -mx-4 h-[2px] bg-zinc-950 dark:bg-zinc-200 rounded-full" />
          )}
        </button>
      ))}
    </div>
  );
}

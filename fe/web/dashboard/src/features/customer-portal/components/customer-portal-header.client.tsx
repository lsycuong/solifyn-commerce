"use client";

import { ISharedBusiness } from "../types";
import { ThemeToggle } from "./theme-toggle.client";
import { ExternalLink } from "lucide-react";
import { LanguageMenu } from "../../../components/layout/Header/language-menu.client";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { Select } from "@/components/ui/Select";

interface Props {
    business: ISharedBusiness | null;
    businesses?: { id: string; title: string }[];
    token: string;
    locale: string;
}

export function CustomerPortalHeader({ business, businesses = [], token, locale }: Props) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const handleBusinessChange = (businessId: string) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("businessId", businessId);
        router.push(`${pathname}?${params.toString()}`, { scroll: false });
    };

    return (
        <header className="border-b border-zinc-100 dark:border-zinc-800 bg-white/50 dark:bg-[#0d0d0d]/50 backdrop-blur-md sticky top-0 z-50">
            <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-zinc-900 dark:bg-zinc-200 text-zinc-200 dark:text-black flex items-center justify-center text-xs font-bold shrink-0">
                        {business?.title?.charAt(0) || "P"}
                    </div>
                    
                    {businesses && businesses.length >= 1 ? (
                        <div className="w-48">
                            <Select
                                options={businesses.map((b) => ({
                                    label: (
                                        <span className="text-sm font-normal normal-case flex items-center gap-2 text-left">
                                            <span className="w-4 h-4 rounded border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-[9px] font-normal text-zinc-400 normal-case bg-transparent shrink-0">
                                                {b.title?.charAt(0) || "B"}
                                            </span>
                                            <span className="truncate">{b.title}</span>
                                        </span>
                                    ),
                                    value: b.id,
                                    searchLabel: b.title,
                                }))}
                                value={business?.id || ""}
                                onChange={handleBusinessChange}
                                searchable={false}
                                className="w-full font-normal normal-case border-none bg-transparent text-sm shadow-none focus:ring-0"
                            />
                        </div>
                    ) : (
                        <span className=" tracking-tight text-zinc-900 dark:text-zinc-200 font-semibold text-sm">
                            {business?.title || "Customer Portal"}
                        </span>
                    )}
                </div>

                <div className="flex items-center gap-4">
                    <LanguageMenu currentLocale={locale} />
                    <ThemeToggle />
                    <a
                        href="https://solifyn.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex  items-center gap-2  px-3 py-1.5 bg-zinc-900 dark:bg-zinc-200 text-zinc-200 dark:text-black rounded hover:opacity-90 transition-all ml-2 text-xs font-semibold"
                    >
                        Access Solifyn
                        <ExternalLink className="w-3 h-3" />
                    </a>
                </div>
            </div>
        </header>
    );
}

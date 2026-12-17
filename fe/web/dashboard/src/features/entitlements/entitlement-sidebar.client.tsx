"use client";

import { useState } from "react";
import { Plus, Search, KeyRound, FileDown, HelpCircle } from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";


interface Entitlement {
  id: string;
  name: string;
  type: "GITHUB" | "DISCORD" | "FRAMER" | "LICENSE" | "DIGITAL";
  status: "active" | "disabled" | string;
  grantsCount: number;
}

interface EntitlementSidebarProps {
  entitlements: Entitlement[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onAdd: () => void;
  className?: string;
}

export function EntitlementSidebar({
  entitlements,
  selectedId,
  onSelect,
  onAdd,
  className,
}: EntitlementSidebarProps) {
  const t = useTranslations("Licenses");
  const [search, setSearch] = useState("");

  const filtered = entitlements.filter(
    (e) =>
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.type.toLowerCase().includes(search.toLowerCase())
  );

  const getIcon = (type: string) => {
    switch (type) {
      case "GITHUB":
        return (
          <svg className="w-5 h-5 text-zinc-900 dark:text-zinc-200 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
          </svg>
        );
      case "DISCORD":
        return (
          <svg className="w-5 h-5 text-blue-500 fill-current" viewBox="0 0 127.14 96.36" xmlns="http://www.w3.org/2000/svg">
            <path d="M107.7,8.07A105.15,105.15,0,0,0,77.26,0a77.19,77.19,0,0,0-3.3,6.83A96.67,96.67,0,0,0,53.22,6.83,77.19,77.19,0,0,0,49.88,0,105.15,105.15,0,0,0,19.44,8.07C3.66,31.58-1.86,54.65,1,77.53A105.73,105.73,0,0,0,32,96.36a77.7,77.7,0,0,0,6.63-10.85,68.43,68.43,0,0,1-10.5-5c.88-.65,1.72-1.34,2.51-2a75.58,75.58,0,0,0,73,0c.8.69,1.63,1.38,2.51,2a68.43,68.43,0,0,1-10.5,5,77.7,77.7,0,0,0,6.63,10.85,105.73,105.73,0,0,0,31-18.83C129.87,50.12,123.77,27.27,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53S36.18,40.36,42.45,40.36,53.83,46,53.83,53,48.72,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.24,60,73.24,53S78.41,40.36,84.69,40.36,96.07,46,96.07,53,91,65.69,84.69,65.69Z" />
          </svg>
        );
      case "FRAMER":
        return (
          <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" fill="#0055FF" viewBox="0 0 256 256" className="size-5"><path d="M200,104H128L56,40H200ZM56,168l72,72V168h72l-72-64H56Z" opacity="0.2"></path><path d="M208,104V40a8,8,0,0,0-8-8H56a8,8,0,0,0-5.31,14L107,96H56a8,8,0,0,0-8,8v64a8,8,0,0,0,2.34,5.66l72,72A8,8,0,0,0,136,240V176h64a8,8,0,0,0,5.31-14L149,112h51A8,8,0,0,0,208,104Zm-29,56H128a8,8,0,0,0-8,8v52.69l-56-56V112h61Zm13-64H131L77,48H192Z"></path></svg>
        );
      case "LICENSE":
        return <KeyRound className="w-5 h-5 text-emerald-500" />;
      case "DIGITAL":
        return <FileDown className="w-5 h-5 text-amber-500" />;
      default:
        return <HelpCircle className="w-5 h-5 text-zinc-400" />;
    }
  };

  return (
    <div className={cn("w-full md:w-80 h-[550px] md:h-full flex flex-col border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden bg-white dark:bg-zinc-200/[0.01]", className)}>
      <div className="py-2 pl-4 pr-2 flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/10">
        <h2 className="text-sm text-zinc-950 dark:text-zinc-200 tracking-tight">{t("entitlements")}</h2>
        <button
          onClick={onAdd}
          className="p-2 bg-zinc-100 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-600 text-zinc-900 dark:text-zinc-200 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
        >
          <Plus className="w-4.5 h-4.5" />
        </button>
      </div>

      <div className="p-3 border-b border-zinc-100 dark:border-zinc-800">
        <div className="relative flex items-center">
          <Search className="absolute left-3 w-4 h-4 text-zinc-400 pointer-events-none" />
          <input
            type="text"
            placeholder={t("searchEntitlements")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none  text-zinc-900 dark:text-zinc-200 placeholder:text-zinc-400"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
        {filtered.length > 0 ? (
          filtered.map((item) => (
            <button
              key={item.id}
              onClick={() => onSelect(item.id)}
              className={`w-full p-3 rounded-lg text-left transition-all border flex items-center justify-between gap-3 ${selectedId === item.id
                ? "bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
                : "bg-transparent border-transparent hover:bg-zinc-50 dark:hover:bg-zinc-900/50"
                }`}
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  {getIcon(item.type)}
                  <span className="text-zinc-900 dark:text-zinc-200 truncate block">
                    {item.name}
                  </span>
                </div>
                <div className="flex items-center gap-2  text-zinc-600 dark:text-zinc-300">
                  <span className="capitalize">{item.type.toLowerCase()}</span>
                  <span>•</span>
                  <span>{t("grants", { count: item.grantsCount })}</span>
                </div>
              </div>
              <StatusBadge status={item.status.toLowerCase()} t={t} />
            </button>
          ))
        ) : (
          <div className="py-10 text-center text-zinc-400 dark:text-zinc-500 italic">
            {t("empty") || "No entitlements found"}
          </div>
        )}
      </div>
    </div>
  );
}

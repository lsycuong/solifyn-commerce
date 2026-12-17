'use client';

import { Check, Copy, Files, MoreVertical, Plus, RefreshCw, SlidersHorizontal, Trash2, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Meter } from "../../types/meter";
import { cn } from "@/lib/utils";

interface MeterSidebarProps {
  meters: Meter[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  statusFilter: "active" | "archived";
  onStatusChange: (status: "active" | "archived") => void;
  onArchive: (id: string) => void;
  onUnarchive: (id: string) => void;
  onDuplicate: (meter: Meter) => void;
  onCopyToLive: (meter: Meter) => void;
  onCopyId: (id: string) => void;
  search: string;
  onSearchChange: (search: string) => void;
  className?: string;
}

export function MeterSidebar({
  meters,
  selectedId,
  onSelect,
  statusFilter,
  onStatusChange,
  onArchive,
  onUnarchive,
  onDuplicate,
  onCopyToLive,
  onCopyId,
  search,
  onSearchChange,
  className
}: MeterSidebarProps) {
  const mt = useTranslations('Meters');
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (statusRef.current && !statusRef.current.contains(event.target as HTMLElement)) {
        setShowStatusMenu(false);
      }
      if (openMenuId && !(event.target as HTMLElement).closest('.meter-menu-container')) {
        setOpenMenuId(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [openMenuId]);

  return (
    <div className={cn("w-full md:w-96 flex flex-col border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden bg-white dark:bg-zinc-950", className)}>
      <div className="p-3 flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800/50">
        <h3 className=" text-zinc-900 dark:text-zinc-200">{mt('sidebar.title')}</h3>
        <div className="flex items-center gap-2">
          <div className="relative" ref={statusRef}>
            <button
              onClick={() => setShowStatusMenu(!showStatusMenu)}
              className={`p-1.5 rounded-md transition-colors ${showStatusMenu ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-200" : "text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"}`}
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
            <AnimatePresence>
              {showStatusMenu && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 10 }}
                  className="absolute right-0 p-1 mt-2 min-w-[140px] w-max bg-white dark:bg-[#0c0c0e] border border-zinc-200 dark:border-zinc-800 rounded-lg z-50 py-1.5 overflow-hidden shadow-xl"
                >
                  {["active", "archived"].map((s) => (
                    <button
                      key={s}
                      onClick={() => {
                        onStatusChange(s as any);
                        setShowStatusMenu(false);
                      }}
                      className="w-full rounded-md flex items-center justify-between px-4 py-2  capitalize text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 hover:text-zinc-950 dark:hover:text-zinc-200 transition-colors whitespace-nowrap gap-4"
                    >
                      {mt(`sidebar.${s}`)}
                      {statusFilter === s && <Check className="w-3 h-3 text-zinc-950 dark:text-zinc-200" />}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <Link
            href="/products/meters/create"
            className="p-2 bg-zinc-100 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-600 text-zinc-900 dark:text-zinc-200 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
          >
            <Plus className="w-4.5 h-4.5" />
          </Link>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2 no-scrollbar">
        {meters.length > 0 ? meters.map((meter) => (
          <div key={meter.id} className="relative meter-menu-container">
            <button
              onClick={() => onSelect(meter.id)}
              className={`w-full p-3 rounded-lg text-left transition-all border flex items-start justify-between group ${selectedId === meter.id
                ? "bg-gray-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
                : "bg-transparent border-zinc-200 dark:border-zinc-800 hover:bg-gray-100 dark:hover:bg-zinc-900"
                }`}
            >
              <div className="space-y-1 overflow-hidden">
                <p className={` truncate ${selectedId === meter.id ? "text-zinc-950 dark:text-zinc-200" : "text-zinc-600 dark:text-zinc-300"}`}>
                  {meter.name}
                </p>
                <p className=" text-zinc-400 lowercase tracking-tight">
                  {mt(`form.aggregationTypes.${meter.aggregationType}`)}
                </p>
              </div>
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenMenuId(openMenuId === meter.id ? null : meter.id);
                }}
                className="p-1 text-zinc-300 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors cursor-pointer"
              >
                <MoreVertical className="w-4 h-4" />
              </div>
            </button>

            <AnimatePresence>
              {openMenuId === meter.id && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -10 }}
                  className="absolute p-1 right-4 top-12 min-w-[180px] w-max bg-white dark:bg-[#0c0c0e] border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-2xl z-[60] overflow-hidden"
                >
                  {[
                    ...(meter.archived ? [
                      { label: mt('sidebar.copyId'), icon: Copy, onClick: () => onCopyId(meter.id) },
                      { type: "separator" },
                      { label: mt('sidebar.unarchive'), icon: RefreshCw, onClick: () => onUnarchive(meter.id), highlight: true }
                    ] : [
                      { label: mt('sidebar.duplicate'), icon: Files, onClick: () => onDuplicate(meter) },
                      { label: mt('sidebar.copyId'), icon: Copy, onClick: () => onCopyId(meter.id) },
                      { label: mt('sidebar.copyToLive'), icon: Zap, onClick: () => onCopyToLive(meter) },
                      { type: "separator" },
                      { label: mt('sidebar.archive'), icon: Trash2, onClick: () => onArchive(meter.id), destructive: true }
                    ])
                  ].map((item, idx) => (
                    item.type === "separator" ? (
                      <div key={idx} className="h-px bg-zinc-100 dark:bg-zinc-800/50 my-1" />
                    ) : (
                      <button
                        key={idx}
                        onClick={() => { item.onClick?.(); setOpenMenuId(null); }}
                        className={`w-full rounded-md flex items-center gap-3 px-4 py-2  transition-colors whitespace-nowrap ${item.destructive
                          ? "text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10"
                          : item.highlight
                            ? "text-zinc-950 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                            : "text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 hover:text-zinc-950 dark:hover:text-zinc-200"
                          }`}
                      >
                        {item.icon && <item.icon className="w-3.5 h-3.5" />}
                        {item.label}
                      </button>
                    )
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )) : (
          <div className="py-10 text-center">
            <p className="text-xs text-zinc-400 italic">{mt('sidebar.noMeters', { status: mt(`sidebar.${statusFilter}`) })}</p>
          </div>
        )}
      </div>
    </div>
  );
}

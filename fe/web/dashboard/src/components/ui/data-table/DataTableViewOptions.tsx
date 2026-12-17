import { Settings, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslations } from "next-intl";
import { useRef, useEffect, useState } from "react";

export interface DataTableViewOptionsProps {
  columns: { id: string; label: string }[];
  visibleColumns: string[];
  onToggleVisibility: (id: string) => void;
  isOpen: boolean;
  onToggleOpen: () => void;
  onClose: () => void;
  /** @deprecated labels are now read from i18n directly — pass any no-op if required for compat */
  bt?: (key: string) => string;
  align?: "left" | "right";
}

export function DataTableViewOptions({
  columns,
  visibleColumns,
  onToggleVisibility,
  isOpen,
  onToggleOpen,
  onClose,
  bt,
}: DataTableViewOptionsProps) {
  const t = useTranslations("actions");

  // Auto-align: measure button position relative to viewport and flip to 'right' when
  // there isn't enough space on the right side to show the 256px (w-64) dropdown.
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [dropdownAlign, setDropdownAlign] = useState<"left" | "right">("left");

  useEffect(() => {
    if (!isOpen || !buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const spaceOnRight = window.innerWidth - rect.left;
    // w-64 = 256px — if there isn't 270px of room to the right, flip to right-aligned
    setDropdownAlign(spaceOnRight < 270 ? "right" : "left");
  }, [isOpen]);

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        onClick={onToggleOpen}
        className="flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-zinc-800/70 rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-gray-200/70 dark:hover:bg-zinc-800 transition-all active:scale-[0.98]"
      >
        <Settings className="w-4 h-4" />
        {t("editColumns")}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={onClose} />
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className={`absolute ${dropdownAlign === "right" ? "right-0" : "left-0"
                } mt-2 w-64 bg-white dark:bg-[#0d0d0d] border border-zinc-200 dark:border-white/10 rounded-xl shadow-xl z-50 overflow-hidden`}
            >
              <div className="py-2 px-4 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-200/[0.02]">
                <h4 className="text-sm text-zinc-600 dark:text-zinc-400">
                  {t("toggleColumns")}
                </h4>
              </div>
              <div className="p-1.5 max-h-[400px] overflow-y-auto custom-scrollbar">
                {columns.map((col) => (
                  <button
                    key={col.id}
                    onClick={() => onToggleVisibility(col.id)}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-md hover:bg-zinc-50 dark:hover:bg-white/5 transition-colors group"
                  >
                    <span
                      className={`text-sm transition-colors ${visibleColumns.includes(col.id)
                          ? "text-zinc-900 dark:text-zinc-200"
                          : "text-zinc-400"
                        }`}
                    >
                      {bt ? bt(col.label) : col.label}
                    </span>
                    {visibleColumns.includes(col.id) && (
                      <Check className="w-4 h-4 text-blue-500" />
                    )}
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

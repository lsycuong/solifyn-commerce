"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp, RefreshCw } from "lucide-react";
import ToggleSwitch from "../shared/toggle-switch.client";
import { cn } from "@/lib/utils";
import { NotificationEmail } from "../../hooks/use-communication-settings";
import { EVENT_FRIENDLY_LABELS } from "../../constants";

interface CategoryAccordionProps {
    emailEntry: NotificationEmail;
    category: {
        key: string;
        labelKey: string;
        events: string[];
    };
    t: any;
    isViewer: boolean;
    expandedCategoryKey: Record<string, string | null>;
    setExpandedCategoryKey: React.Dispatch<React.SetStateAction<Record<string, string | null>>>;
    updatingPrefs: Record<string, boolean>;
    togglePreference: (emailId: string, eventKey: string, enabled: boolean) => void;
    toggleCategory: (emailId: string, events: string[], enabled: boolean) => void;
}

export default function CategoryAccordion({
    emailEntry,
    category,
    t,
    isViewer,
    expandedCategoryKey,
    setExpandedCategoryKey,
    updatingPrefs,
    togglePreference,
    toggleCategory,
}: CategoryAccordionProps) {
    const catKey = `${emailEntry.id}:${category.key}`;
    const isCatExpanded = expandedCategoryKey[emailEntry.id] === category.key;

    const getPref = (email: NotificationEmail, eventKey: string): boolean => {
        return email.preferences.find(p => p.eventKey === eventKey)?.enabled ?? false;
    };

    const isCategoryAllEnabled = (email: NotificationEmail, events: string[]) =>
        events.every(e => getPref(email, e));

    const isCategoryAllDisabled = (email: NotificationEmail, events: string[]) =>
        events.every(e => !getPref(email, e));

    const catAllEnabled = isCategoryAllEnabled(emailEntry, category.events);
    const catAllDisabled = isCategoryAllDisabled(emailEntry, category.events);

    return (
        <div className="bg-transparent">
            {/* Category Header */}
            <div
                onClick={() =>
                    setExpandedCategoryKey(prev => ({
                        ...prev,
                        [emailEntry.id]: prev[emailEntry.id] === category.key ? null : category.key
                    }))
                }
                className="px-6 py-3 flex items-center justify-between cursor-pointer hover:bg-zinc-100/50 dark:hover:bg-white/[0.02] transition-all select-none bg-transparent"
            >
                <div className="flex items-center gap-2">
                    {isCatExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5 text-zinc-400" />
                    ) : (
                        <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
                    )}
                    <span className="  text-zinc-700 dark:text-zinc-300">
                        {t(category.labelKey as any)}
                    </span>
                    <span className="text-xs text-zinc-400">
                        ({category.events.filter(e => getPref(emailEntry, e)).length}/{category.events.length})
                    </span>
                </div>

                {!isViewer && (
                    <button
                        id={`cat-toggle-${catKey}`}
                        onClick={(e) => {
                            e.stopPropagation();
                            toggleCategory(emailEntry.id, category.events, catAllDisabled ? true : !catAllEnabled);
                        }}
                        className={cn(
                            "text-xs px-2.5 py-1 rounded-md border transition-all cursor-pointer",
                            catAllEnabled
                                ? "border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/5"
                                : "border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-white/5"
                        )}
                    >
                        {catAllEnabled ? t('disableAll') : t('enableAll')}
                    </button>
                )}
            </div>

            {/* Individual Event Toggles */}
            <AnimatePresence initial={false}>
                {isCatExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: "easeInOut" }}
                        className="overflow-hidden bg-transparent"
                    >
                        <div className="px-6 pb-3 space-y-2 bg-transparent">
                            {category.events.map((eventKey) => {
                                const prefKey = `${emailEntry.id}:${eventKey}`;
                                const isEnabled = getPref(emailEntry, eventKey);
                                const isUpdating = updatingPrefs[prefKey];
                                const friendlyLabel = EVENT_FRIENDLY_LABELS[eventKey] || eventKey;

                                return (
                                    <div
                                        key={eventKey}
                                        className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-zinc-50 dark:hover:bg-white/[0.03] transition-all bg-transparent"
                                    >
                                        <div className="flex items-center gap-2">
                                            {isUpdating && (
                                                <RefreshCw className="w-3 h-3 text-zinc-400 animate-spin" />
                                            )}
                                            <label
                                                htmlFor={`pref-${prefKey}`}
                                                className=" text-zinc-600 dark:text-zinc-400 cursor-pointer select-none"
                                            >
                                                {friendlyLabel}
                                            </label>
                                        </div>
                                        <ToggleSwitch
                                            id={`pref-${prefKey}`}
                                            checked={isEnabled}
                                            onChange={(val) => togglePreference(emailEntry.id, eventKey, val)}
                                            disabled={isViewer || isUpdating}
                                        />
                                    </div>
                                );
                            })}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

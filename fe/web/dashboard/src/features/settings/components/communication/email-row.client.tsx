"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp, Mail, Trash2 } from "lucide-react";
import { NotificationEmail } from "../../hooks/use-communication-settings";
import { EVENT_CATEGORIES } from "../../constants";
import CategoryAccordion from "./category-accordion.client";

interface EmailRowProps {
    emailEntry: NotificationEmail;
    t: any;
    isViewer: boolean;
    setEmailToRemove: (email: NotificationEmail) => void;
    expandedEmailId: string | null;
    setExpandedEmailId: (val: string | null) => void;
    expandedCategoryKey: Record<string, string | null>;
    setExpandedCategoryKey: React.Dispatch<React.SetStateAction<Record<string, string | null>>>;
    updatingPrefs: Record<string, boolean>;
    togglePreference: (emailId: string, eventKey: string, enabled: boolean) => void;
    toggleAllForEmail: (emailId: string, enabled: boolean, allKeys: string[]) => void;
    toggleCategory: (emailId: string, events: string[], enabled: boolean) => void;
}

export default function EmailRow({
    emailEntry,
    t,
    isViewer,
    setEmailToRemove,
    expandedEmailId,
    setExpandedEmailId,
    expandedCategoryKey,
    setExpandedCategoryKey,
    updatingPrefs,
    togglePreference,
    toggleAllForEmail,
    toggleCategory,
}: EmailRowProps) {
    const isExpanded = expandedEmailId === emailEntry.id;
    const allKeys = EVENT_CATEGORIES.flatMap(c => c.events);
    const getPref = (email: NotificationEmail, eventKey: string): boolean => {
        return email.preferences.find(p => p.eventKey === eventKey)?.enabled ?? false;
    };
    const allEnabled = allKeys.every(e => getPref(emailEntry, e));
    const allDisabled = allKeys.every(e => !getPref(emailEntry, e));

    return (
        <div className="overflow-hidden">
            {/* Email Row Header */}
            <div
                onClick={() => setExpandedEmailId(isExpanded ? null : emailEntry.id)}
                className="px-6 py-4 flex items-center justify-between cursor-pointer hover:bg-zinc-50 dark:hover:bg-white/[0.02] transition-all select-none bg-transparent"
            >
                <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center shrink-0">
                        <Mail className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
                    </div>
                    <div className="min-w-0">
                        <p className="  text-zinc-800 dark:text-zinc-200 truncate">
                            {emailEntry.email}
                        </p>
                        <p className="text-xs text-zinc-400 mt-0.5">
                            {t('alertsEnabledCount', {
                                enabled: emailEntry.preferences.filter(p => p.enabled).length,
                                total: emailEntry.preferences.length
                            })}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                    {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-zinc-400" />
                    ) : (
                        <ChevronDown className="w-4 h-4 text-zinc-400" />
                    )}
                </div>
            </div>

            {/* Expanded Email Panel */}
            <AnimatePresence initial={false}>
                {isExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: "easeInOut" }}
                        className="overflow-hidden bg-transparent"
                    >
                        <div className="border-t border-zinc-200 dark:border-white/10 bg-transparent">
                            {/* Action Bar */}
                            <div className="px-6 py-3 flex items-center justify-between border-b border-zinc-200 dark:border-white/10 bg-transparent">
                                <div className="flex items-center gap-2">
                                    {!isViewer && (
                                        <>
                                            <button
                                                id={`enable-all-${emailEntry.id}`}
                                                onClick={(e) => { e.stopPropagation(); toggleAllForEmail(emailEntry.id, true, allKeys); }}
                                                disabled={allEnabled}
                                                className="text-xs px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-white/10 hover:bg-zinc-100 dark:hover:bg-white/5 text-zinc-700 dark:text-zinc-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                                            >
                                                {t('enableAll')}
                                            </button>
                                            <button
                                                id={`disable-all-${emailEntry.id}`}
                                                onClick={(e) => { e.stopPropagation(); toggleAllForEmail(emailEntry.id, false, allKeys); }}
                                                disabled={allDisabled}
                                                className="text-xs px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-white/10 hover:bg-zinc-100 dark:hover:bg-white/5 text-zinc-700 dark:text-zinc-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                                            >
                                                {t('disableAll')}
                                            </button>
                                        </>
                                    )}
                                </div>

                                {!isViewer && (
                                    <button
                                        id={`remove-email-${emailEntry.id}`}
                                        onClick={(e) => { e.stopPropagation(); setEmailToRemove(emailEntry); }}
                                        className="text-xs px-3 py-1.5 rounded-lg border border-red-500/20 hover:bg-red-500/5 text-red-500 flex items-center gap-1.5 transition-all cursor-pointer"
                                    >
                                        <Trash2 className="w-3 h-3" />
                                        {t('remove')}
                                    </button>
                                )}
                            </div>

                            {/* Event Categories Accordions */}
                            <div className="divide-y divide-zinc-200 dark:divide-white/10 bg-transparent">
                                {EVENT_CATEGORIES.map((category) => (
                                    <CategoryAccordion
                                        key={category.key}
                                        emailEntry={emailEntry}
                                        category={category}
                                        t={t}
                                        isViewer={isViewer}
                                        expandedCategoryKey={expandedCategoryKey}
                                        setExpandedCategoryKey={setExpandedCategoryKey}
                                        updatingPrefs={updatingPrefs}
                                        togglePreference={togglePreference}
                                        toggleCategory={toggleCategory}
                                    />
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

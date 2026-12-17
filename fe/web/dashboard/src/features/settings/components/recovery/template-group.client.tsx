"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp, Mail, Edit } from "lucide-react";
import ToggleSwitch from "../shared/toggle-switch.client";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/Skeleton";
import { TemplateData } from "../../hooks/use-recovery-settings";

interface TemplateGroupProps {
    triggerType: string;
    labelKey: string;
    t: any;
    isViewer: boolean;
    emailsQuery: any;
    expandedGroups: Record<string, boolean>;
    setExpandedGroups: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
    setSelectedTemplate: (template: TemplateData) => void;
    updateTemplateMutation: any;
}

export default function TemplateGroup({
    triggerType,
    labelKey,
    t,
    isViewer,
    emailsQuery,
    expandedGroups,
    setExpandedGroups,
    setSelectedTemplate,
    updateTemplateMutation,
}: TemplateGroupProps) {
    const groupTemplates = emailsQuery.data?.filter((temp: TemplateData) => temp.triggerType === triggerType) || [];
    const isGroupExpanded = expandedGroups[triggerType];

    return (
        <div className="border border-zinc-200/60 dark:border-zinc-800 rounded-xl overflow-hidden">
            <div
                onClick={() => setExpandedGroups(prev => ({ ...prev, [triggerType]: !prev[triggerType] }))}
                className="px-5 py-3.5 border-b border-zinc-200/60 dark:border-zinc-800 flex items-center justify-between cursor-pointer hover:bg-zinc-50/50 dark:hover:bg-white/[0.01] transition-all select-none"
            >
                <div className="flex items-center gap-2">
                    {isGroupExpanded ? (
                        <ChevronUp className="w-4 h-4 text-zinc-400" />
                    ) : (
                        <ChevronDown className="w-4 h-4 text-zinc-400" />
                    )}
                    <span className="  text-zinc-700 dark:text-zinc-300">
                        {t(labelKey as any)}
                    </span>
                    {!emailsQuery.isLoading && (
                        <span className="text-xs text-zinc-400">
                            ({groupTemplates.filter((temp: TemplateData) => temp.isActive).length}/{groupTemplates.length} {t('active').toLowerCase()})
                        </span>
                    )}
                </div>
            </div>

            <AnimatePresence initial={false}>
                {isGroupExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: "easeInOut" }}
                        className="overflow-hidden bg-transparent"
                    >
                        <div className="divide-y divide-zinc-200/60 dark:divide-white/5">
                            {emailsQuery.isLoading ? (
                                <div className="p-4 space-y-4">
                                    {[1, 2].map((i) => (
                                        <div key={i} className="flex items-center justify-between gap-4">
                                            <div className="flex items-center gap-3 w-full">
                                                <Skeleton className="w-8 h-8 rounded-lg shrink-0" />
                                                <div className="space-y-2 w-full max-w-sm">
                                                    <Skeleton className="h-4 w-1/2" />
                                                    <Skeleton className="h-3 w-full" />
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3 shrink-0">
                                                <Skeleton className="w-7 h-7 rounded-lg" />
                                                <Skeleton className="w-9 h-5 rounded-full" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : groupTemplates.length === 0 ? (
                                <div className="p-6 text-center text-xs text-zinc-400">
                                    No templates configured
                                </div>
                            ) : (
                                groupTemplates.map((template: TemplateData) => {
                                    const delayLabel = template.delayHours % 24 === 0
                                        ? t('daysDelay', { days: template.delayHours / 24 })
                                        : t('hoursDelay', { hours: template.delayHours });

                                    return (
                                        <div key={template.id} className="p-4 flex items-center justify-between gap-4 hover:bg-zinc-50/30 dark:hover:bg-white/[0.005] transition-all">
                                            <div className="flex items-center gap-3 min-w-0 flex-1">
                                                <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center shrink-0">
                                                    <Mail className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-zinc-800 dark:text-zinc-200 truncate">
                                                            {template.subject}
                                                        </span>
                                                        <span className={cn(
                                                            "px-1.5 py-0.5 rounded-md",
                                                            template.isActive
                                                                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                                                : "bg-zinc-100 text-zinc-600 dark:text-zinc-400 dark:bg-zinc-800 dark:text-zinc-400"
                                                        )}>
                                                            {delayLabel}
                                                        </span>
                                                    </div>
                                                    <p className="text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 truncate mt-0.5 max-w-xl">
                                                        {template.body}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3 shrink-0">
                                                <button
                                                    onClick={() => setSelectedTemplate(template)}
                                                    className="p-1.5 text-zinc-600 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 transition-all active:scale-95 cursor-pointer"
                                                >
                                                    <Edit className="w-4.5 h-4.5" />
                                                </button>

                                                <ToggleSwitch
                                                    id={`toggle-template-${template.id}`}
                                                    checked={template.isActive}
                                                    onChange={(val) => {
                                                        updateTemplateMutation.mutate({
                                                            emailId: template.id,
                                                            data: { isActive: val }
                                                        });
                                                    }}
                                                    disabled={isViewer || updateTemplateMutation.isPending}
                                                />
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

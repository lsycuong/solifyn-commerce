"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp } from "lucide-react";
import ToggleSwitch from "../shared/toggle-switch.client";
import { Skeleton } from "@/components/ui/Skeleton";
import TemplateGroup from "./template-group.client";
import { TemplateData } from "../../hooks/use-recovery-settings";

interface RecoveryCardProps {
    title: string;
    description: string;
    enabledKey: "abandonedCartEnabled" | "dunningEnabled";
    isOpen: boolean;
    setIsOpen: (val: boolean) => void;
    settingsQuery: any;
    updateSettingsMutation: any;
    isViewer: boolean;
    t: any;
    emailsQuery: any;
    expandedGroups: Record<string, boolean>;
    setExpandedGroups: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
    setSelectedTemplate: (template: TemplateData) => void;
    updateTemplateMutation: any;
    groups: Array<{ triggerType: string; labelKey: string }>;
}

export default function RecoveryCard({
    title,
    description,
    enabledKey,
    isOpen,
    setIsOpen,
    settingsQuery,
    updateSettingsMutation,
    isViewer,
    t,
    emailsQuery,
    expandedGroups,
    setExpandedGroups,
    setSelectedTemplate,
    updateTemplateMutation,
    groups,
}: RecoveryCardProps) {
    const isChecked = settingsQuery.data?.[enabledKey] ?? false;

    return (
        <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden">
            <div
                onClick={() => setIsOpen(!isOpen)}
                className="px-6 py-4 flex items-center justify-between cursor-pointer transition-all select-none"
            >
                <div className="flex items-center gap-3">
                    <h2 className="text-zinc-800 dark:text-zinc-200 ">
                        {title}
                    </h2>
                    {updateSettingsMutation.isPending && (
                        <span className="text-xs text-zinc-400 animate-pulse">Saving...</span>
                    )}
                </div>
                <div className="flex items-center gap-4" onClick={(e) => e.stopPropagation()}>
                    {settingsQuery.isLoading ? (
                        <Skeleton className="h-5 w-9 rounded-full shrink-0" />
                    ) : (
                        <ToggleSwitch
                            id={`${enabledKey}-switch`}
                            checked={isChecked}
                            onChange={(val) => {
                                updateSettingsMutation.mutate({ [enabledKey]: val });
                            }}
                            disabled={isViewer || updateSettingsMutation.isPending || settingsQuery.isLoading}
                        />
                    )}
                    <div className="cursor-pointer" onClick={() => setIsOpen(!isOpen)}>
                        {isOpen ? (
                            <ChevronUp className="w-4 h-4 text-zinc-400" />
                        ) : (
                            <ChevronDown className="w-4 h-4 text-zinc-400" />
                        )}
                    </div>
                </div>
            </div>

            <AnimatePresence initial={false}>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: "easeInOut" }}
                        className="overflow-hidden"
                    >
                        <div className="p-6 space-y-6">
                            <p className=" text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 max-w-2xl">
                                {description}
                            </p>

                            <div className="space-y-4">
                                {groups.map((group) => (
                                    <TemplateGroup
                                        key={group.triggerType}
                                        triggerType={group.triggerType}
                                        labelKey={group.labelKey}
                                        t={t}
                                        isViewer={isViewer}
                                        emailsQuery={emailsQuery}
                                        expandedGroups={expandedGroups}
                                        setExpandedGroups={setExpandedGroups}
                                        setSelectedTemplate={setSelectedTemplate}
                                        updateTemplateMutation={updateTemplateMutation}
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

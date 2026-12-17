"use client";

import { Mail } from "lucide-react";
import { Skeleton } from "@/components/ui/Skeleton";
import EmailRow from "./email-row.client";
import { NotificationEmail } from "../../hooks/use-communication-settings";

interface NotificationEmailsCardProps {
    t: any;
    isViewer: boolean;
    notifEmailsQuery: any;
    setEmailToRemove: (email: NotificationEmail) => void;
    expandedEmailId: string | null;
    setExpandedEmailId: (val: string | null) => void;
    expandedCategoryKey: Record<string, string | null>;
    setExpandedCategoryKey: React.Dispatch<React.SetStateAction<Record<string, string | null>>>;
    updatingPrefs: Record<string, boolean>;
    togglePreference: (emailId: string, eventKey: string, enabled: boolean) => void;
    toggleAllForEmail: (emailId: string, enabled: boolean, allKeys: string[]) => void;
    toggleCategory: (emailId: string, events: string[], enabled: boolean) => void;
    resetForm: () => void;
    setShowAddModal: (val: boolean) => void;
}

export default function NotificationEmailsCard({
    t,
    isViewer,
    notifEmailsQuery,
    setEmailToRemove,
    expandedEmailId,
    setExpandedEmailId,
    expandedCategoryKey,
    setExpandedCategoryKey,
    updatingPrefs,
    togglePreference,
    toggleAllForEmail,
    toggleCategory,
    resetForm,
    setShowAddModal,
}: NotificationEmailsCardProps) {
    const notifEmails = notifEmailsQuery.data || [];

    return (
        <div className="border border-zinc-200 dark:border-white/10 rounded-xl overflow-hidden">
            {/* Card Header */}
            <div className="px-6 py-4 border-b border-zinc-200 dark:border-white/10 flex items-center justify-between gap-3 bg-transparent">
                <div>
                    <h2 className="text-zinc-800 dark:text-zinc-200 ">
                        {t('yourEmailsTitle')}
                    </h2>
                    <p className="text-zinc-600 dark:text-zinc-400 dark:text-zinc-400  mt-0.5">
                        {t('yourEmailsSubtitle')}
                    </p>
                </div>

                {!isViewer && (
                    <button
                        id="add-notification-email-btn"
                        onClick={() => { resetForm(); setShowAddModal(true); }}
                        className="inline-flex items-center gap-1.5 px-3 py-2  border border-zinc-200 dark:border-white/10 hover:bg-zinc-50 dark:hover:bg-zinc-900 rounded-lg text-zinc-700 dark:text-zinc-300 transition-all active:scale-95 cursor-pointer"
                    >
                        {t('addEmailBtn')}
                    </button>
                )}
            </div>

            {/* Email List or Skeletons */}
            <div className="divide-y divide-zinc-200 dark:divide-white/10 bg-transparent">
                {notifEmailsQuery.isLoading ? (
                    <div className="px-6 py-4 space-y-4">
                        {[1, 2].map((i) => (
                            <div key={i} className="flex items-center justify-between">
                                <div className="flex items-center gap-3 w-full">
                                    <Skeleton className="w-8 h-8 rounded-full shrink-0" />
                                    <div className="space-y-2 w-full max-w-xs">
                                        <Skeleton className="h-4 w-1/2" />
                                        <Skeleton className="h-3 w-1/3" />
                                    </div>
                                </div>
                                <Skeleton className="w-4 h-4 rounded shrink-0" />
                            </div>
                        ))}
                    </div>
                ) : notifEmails.length === 0 ? (
                    <div className="px-6 py-10 text-center bg-transparent">
                        <Mail className="w-8 h-8 text-zinc-300 dark:text-zinc-600 mx-auto mb-3" />
                        <p className=" text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">
                            {t('yourEmailsSubtitle')}
                        </p>
                        {!isViewer && (
                            <button
                                onClick={() => { resetForm(); setShowAddModal(true); }}
                                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2  bg-zinc-950 dark:bg-zinc-50 text-zinc-200 dark:text-zinc-950 rounded-lg hover:opacity-90 transition-all active:scale-95 cursor-pointer"
                            >
                                {t('addEmailBtn')}
                            </button>
                        )}
                    </div>
                ) : (
                    notifEmails.map((emailEntry: NotificationEmail) => (
                        <EmailRow
                            key={emailEntry.id}
                            emailEntry={emailEntry}
                            t={t}
                            isViewer={isViewer}
                            setEmailToRemove={setEmailToRemove}
                            expandedEmailId={expandedEmailId}
                            setExpandedEmailId={setExpandedEmailId}
                            expandedCategoryKey={expandedCategoryKey}
                            setExpandedCategoryKey={setExpandedCategoryKey}
                            updatingPrefs={updatingPrefs}
                            togglePreference={togglePreference}
                            toggleAllForEmail={toggleAllForEmail}
                            toggleCategory={toggleCategory}
                        />
                    ))
                )}
            </div>
        </div>
    );
}

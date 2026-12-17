"use client";

import { X, RefreshCw } from "lucide-react";
import { NotificationEmail } from "../../hooks/use-communication-settings";

interface RemoveEmailModalProps {
    emailToRemove: NotificationEmail | null;
    setEmailToRemove: (email: NotificationEmail | null) => void;
    t: any;
    removeMutation: any;
}

export default function RemoveEmailModal({
    emailToRemove,
    setEmailToRemove,
    t,
    removeMutation,
}: RemoveEmailModalProps) {
    if (!emailToRemove) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                onClick={() => setEmailToRemove(null)}
            />
            {/* Modal Card */}
            <div className="relative z-10 w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-200 dark:border-white/10 p-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base  text-zinc-900 dark:text-zinc-200">
                        {t('removeEmailTitle') || 'Remove Email Alerts'}
                    </h3>
                    <button
                        onClick={() => setEmailToRemove(null)}
                        className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-white/5 text-zinc-400 transition-all cursor-pointer"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <div className="space-y-4">
                    <p className=" text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">
                        {t('removeEmailConfirm', { email: emailToRemove.email }) || `Are you sure you want to stop sending notifications to ${emailToRemove.email}?`}
                    </p>

                    <div className="flex items-center gap-3 pt-2">
                        <button
                            type="button"
                            onClick={() => setEmailToRemove(null)}
                            className="flex-1 px-4 py-2.5 rounded-lg border border-zinc-200 dark:border-white/10  text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-white/5 transition-all cursor-pointer"
                        >
                            {t('cancel')}
                        </button>
                        <button
                            type="button"
                            onClick={() => removeMutation.mutate(emailToRemove.id)}
                            disabled={removeMutation.isPending}
                            className="flex-1 px-4 py-2.5 rounded-lg bg-red-500 text-zinc-200   hover:bg-red-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                        >
                            {removeMutation.isPending ? (
                                <><RefreshCw className="w-3.5 h-3.5 animate-spin" /> Removing...</>
                            ) : (
                                t('remove')
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

"use client";

import { X, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

interface AddEmailModalProps {
    showAddModal: boolean;
    setShowAddModal: (val: boolean) => void;
    t: any;
    register: any;
    handleSubmit: any;
    reset: () => void;
    errors: any;
    onAddEmail: (data: any) => void;
}

export default function AddEmailModal({
    showAddModal,
    setShowAddModal,
    t,
    register,
    handleSubmit,
    reset,
    errors,
    onAddEmail,
}: AddEmailModalProps) {
    if (!showAddModal) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                onClick={() => { setShowAddModal(false); reset(); }}
            />
            {/* Modal Card */}
            <div className="relative z-10 w-full max-w-md bg-white dark:bg-zinc-950 rounded-xl shadow-xl border border-zinc-200 dark:border-white/10 p-6">
                <div className="flex items-center justify-between mb-5">
                    <div>
                        <h3 className="text-base  text-zinc-900 dark:text-zinc-200">
                            {t('addEmailBtn')}
                        </h3>
                        <p className=" text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 mt-0.5">
                            {t('yourEmailsSubtitle')}
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit(onAddEmail)} className="space-y-4">
                    <div className="space-y-1.5">
                        <label className="  text-zinc-700 dark:text-zinc-300">
                            {t('emailInputLabel')}
                        </label>
                        <input
                            id="notification-email-input"
                            type="email"
                            autoFocus
                            placeholder={t('emailInputPlaceholder')}
                            {...register('email', {
                                required: t('emailRequired'),
                                pattern: {
                                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                    message: t('emailInvalid'),
                                }
                            })}
                            className={cn(
                                "w-full px-3 mt-2 py-2.5 rounded-lg border bg-transparent  outline-none transition-all",
                                "placeholder:text-zinc-400 text-zinc-900 dark:text-zinc-200",
                                "focus:ring-2 focus:ring-zinc-500/20",
                                errors.email
                                    ? "border-red-400 focus:border-red-400"
                                    : "border-zinc-200 dark:border-white/10 focus:border-zinc-400 dark:focus:border-white/20"
                            )}
                        />
                        {errors.email && (
                            <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
                                <ShieldAlert className="w-3 h-3" />
                                {errors.email.message}
                            </p>
                        )}
                    </div>

                    <div className="flex items-center gap-3 pt-1">
                        <button
                            type="button"
                            onClick={() => { setShowAddModal(false); reset(); }}
                            className="flex-1 px-4 py-2.5 rounded-lg border border-zinc-200 dark:border-white/10  text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-white/5 transition-all cursor-pointer"
                        >
                            {t('cancel')}
                        </button>
                        <button
                            type="submit"
                            className="flex-1 px-4 py-2.5 rounded-lg bg-zinc-950 dark:bg-zinc-50 text-zinc-200 dark:text-zinc-950   hover:opacity-90 transition-all cursor-pointer"
                        >
                            {t('confirm')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

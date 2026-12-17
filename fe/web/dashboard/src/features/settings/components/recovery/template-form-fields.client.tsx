"use client";

import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface TemplateFormFieldsProps {
    register: any;
    isViewer: boolean;
    t: any;
    errors: any;
}

export default function TemplateFormFields({
    register,
    isViewer,
    t,
    errors,
}: TemplateFormFieldsProps) {
    return (
        <div className="space-y-5">
            {/* Send after (Days & Hours) */}
            <div className="space-y-1.5">
                <label className="  text-zinc-700 dark:text-zinc-300">
                    {t('sendAfterLabel')}
                </label>
                <div className="flex items-center gap-4">
                    <div className="flex-1 flex items-stretch rounded-lg border border-zinc-200 dark:border-white/10 bg-transparent overflow-hidden">
                        <input
                            type="number"
                            min="0"
                            {...register('days', { required: true, min: 0, valueAsNumber: true })}
                            disabled={isViewer}
                            className="w-full px-3 py-2.5  bg-transparent outline-none text-zinc-900 dark:text-zinc-200"
                        />
                        <span className="px-4 flex items-center justify-center text-xs  text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800 dark:text-zinc-400 border-l border-zinc-200 dark:border-white/10 shrink-0">
                            {t('daysLabel')}
                        </span>
                    </div>
                    <div className="flex-1 flex items-stretch rounded-lg border border-zinc-200 dark:border-white/10 bg-transparent overflow-hidden">
                        <input
                            type="number"
                            min="0"
                            max="23"
                            {...register('hours', { required: true, min: 0, max: 23, valueAsNumber: true })}
                            disabled={isViewer}
                            className="w-full px-3 py-2.5  bg-transparent outline-none text-zinc-900 dark:text-zinc-200"
                        />
                        <span className="px-4 flex items-center justify-center text-xs  text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800 dark:text-zinc-400 border-l border-zinc-200 dark:border-white/10 shrink-0">
                            {t('hoursLabel')}
                        </span>
                    </div>
                </div>
            </div>

            {/* Reply-to email */}
            <div className="space-y-1.5">
                <label className="  text-zinc-700 dark:text-zinc-300">
                    {t('replyToLabel')}
                </label>
                <input
                    type="email"
                    placeholder={t('replyToPlaceholder')}
                    {...register('replyTo')}
                    disabled={isViewer}
                    className={cn(
                        "w-full px-3 py-2.5 rounded-lg border bg-transparent  outline-none transition-all",
                        "placeholder:text-zinc-400 text-zinc-900 dark:text-zinc-200",
                        "focus:ring-2 focus:ring-zinc-500/20 border-zinc-200 dark:border-white/10 focus:border-zinc-400 dark:focus:border-white/20"
                    )}
                />
            </div>

            {/* Subject Line */}
            <div className="space-y-1.5">
                <label className="  text-zinc-700 dark:text-zinc-300">
                    {t('subjectLabel')}
                </label>
                <input
                    type="text"
                    placeholder={t('subjectPlaceholder')}
                    {...register('subject', { required: t('subjectRequired') })}
                    disabled={isViewer}
                    className={cn(
                        "w-full px-3 py-2.5 rounded-lg border bg-transparent  outline-none transition-all",
                        "placeholder:text-zinc-400 text-zinc-900 dark:text-zinc-200",
                        "focus:ring-2 focus:ring-zinc-500/20",
                        errors.subject
                            ? "border-red-400 focus:border-red-400"
                            : "border-zinc-200 dark:border-white/10 focus:border-zinc-400 dark:focus:border-white/20"
                    )}
                />
                {errors.subject && (
                    <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        {errors.subject.message}
                    </p>
                )}
            </div>

            {/* Email Body Text */}
            <div className="space-y-1.5">
                <label className="  text-zinc-700 dark:text-zinc-300">
                    {t('bodyLabel')}
                </label>
                <textarea
                    rows={8}
                    placeholder={t('bodyPlaceholder')}
                    {...register('body', { required: t('bodyRequired') })}
                    disabled={isViewer}
                    className={cn(
                        "w-full px-3 py-2.5 rounded-lg border bg-transparent  outline-none transition-all resize-none font-sans leading-relaxed",
                        "placeholder:text-zinc-400 text-zinc-900 dark:text-zinc-200",
                        "focus:ring-2 focus:ring-zinc-500/20",
                        errors.body
                            ? "border-red-400 focus:border-red-400"
                            : "border-zinc-200 dark:border-white/10 focus:border-zinc-400 dark:focus:border-white/20"
                    )}
                />
                {errors.body && (
                    <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        {errors.body.message}
                    </p>
                )}
            </div>
        </div>
    );
}

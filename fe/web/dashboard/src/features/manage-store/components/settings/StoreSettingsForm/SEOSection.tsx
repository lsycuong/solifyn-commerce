"use client";

import { Share2 } from "lucide-react";

interface SEOSectionProps {
    t: any;
    settings: any;
    setSettings: (settings: any) => void;
}

export function SEOSection({ t, settings, setSettings }: SEOSectionProps) {
    return (
        <div className="space-y-6">
            <div className="space-y-1">
                <h3 className=" text-zinc-900 dark:text-zinc-200">{t('sections.seo')}</h3>
                <p className="text-zinc-600 dark:text-zinc-400 ">{t('fields.pageTitleHint')}</p>
            </div>

            <div className="space-y-6">
                <div className="space-y-3">
                    <label className=" text-zinc-600 dark:text-zinc-300">{t('fields.pageTitle')}</label>
                    <input
                        type="text"
                        value={settings.pageTitle}
                        onChange={e => setSettings({ ...settings, pageTitle: e.target.value })}
                        placeholder={t('placeholders.pageTitle')}
                        className="w-full mt-3 px-4 py-2 border border-zinc-300 dark:border-white/[0.08] rounded-xl dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-500/20 "
                    />
                </div>

                <div className="space-y-3">
                    <label className=" text-zinc-600 dark:text-zinc-300">{t('fields.metaDescription')}</label>
                    <textarea
                        rows={3}
                        value={settings.seoDescription}
                        onChange={e => setSettings({ ...settings, seoDescription: e.target.value })}
                        placeholder={t('placeholders.metaDescription')}
                        className="w-full mt-3 px-4 py-2 border border-zinc-300 dark:border-white/[0.08] rounded-xl dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-500/20 resize-y min-h-[80px]"
                    />
                    <p className="text-zinc-400  leading-relaxed">{t('fields.metaDescriptionHint')}</p>
                </div>
            </div>
        </div>
    );
}

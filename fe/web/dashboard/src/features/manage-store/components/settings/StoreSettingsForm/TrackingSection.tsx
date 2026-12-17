"use client";

import { Layout } from "lucide-react";

interface TrackingSectionProps {
    t: any;
    settings: any;
    setSettings: (settings: any) => void;
}

export function TrackingSection({ t, settings, setSettings }: TrackingSectionProps) {
    return (
        <section className=" border border-zinc-300 dark:border-white/10 rounded-xl overflow-hidden">
            <div className="px-6 py-5 border-b border-zinc-300 dark:border-white/10 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-500">
                    <Layout className="w-4 h-4" />
                </div>
                <h2 className=" text-zinc-900 dark:text-zinc-200">{t('sections.tracking')}</h2>
            </div>
            <div className="p-6 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                        <label className=" text-zinc-600 dark:text-zinc-300">{t('fields.googleAnalytics')}</label>
                        <input
                            type="text"
                            value={settings.googleAnalyticsId}
                            onChange={e => setSettings({ ...settings, googleAnalyticsId: e.target.value })}
                            placeholder="G-ZB7XXXXXXX"
                            className="w-full mt-3 px-4 py-2.5 bg-transparent border border-zinc-300 dark:border-white/[0.08] rounded-xl dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-500/20 "
                        />
                        <p className="text-zinc-400 ">{t('fields.googleAnalyticsHint')}</p>
                    </div>
                    <div className="space-y-3">
                        <label className=" text-zinc-600 dark:text-zinc-300">{t('fields.gtm')}</label>
                        <input
                            type="text"
                            value={settings.googleTagManagerId}
                            onChange={e => setSettings({ ...settings, googleTagManagerId: e.target.value })}
                            placeholder="GTM-XXXXXXX"
                            className="w-full mt-3 px-4 py-2.5 bg-transparent border border-zinc-300 dark:border-white/[0.08] rounded-xl dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-500/20 "
                        />
                        <p className="text-zinc-400 ">{t('fields.gtmHint')}</p>
                    </div>
                </div>

                <div className="space-y-3">
                    <label className=" text-zinc-600 dark:text-zinc-300">{t('fields.metaPixel')}</label>
                    <input
                        type="text"
                        value={settings.metaPixelId}
                        onChange={e => setSettings({ ...settings, metaPixelId: e.target.value })}
                        placeholder="123456789012345"
                        className="w-full mt-3 px-4 py-2.5 bg-transparent border border-zinc-300 dark:border-white/[0.08] rounded-xl dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-500/20 "
                    />
                    <p className="text-zinc-400 ">{t('fields.metaPixelHint')}</p>
                </div>
            </div>
        </section>
    );
}

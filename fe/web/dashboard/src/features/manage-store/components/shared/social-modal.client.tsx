"use client";

import { motion, AnimatePresence } from "framer-motion";
import { SocialIcon } from "@/features/manage-store/components/shared/social-icon";
import { SocialLink } from "@/features/manage-store/types";
import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";

const SocialPlatforms = [
    { value: 'facebook', label: 'Facebook' },
    { value: 'twitter', label: 'Twitter' },
    { value: 'instagram', label: 'Instagram' },
    { value: 'youtube', label: 'Youtube' },
    { value: 'tiktok', label: 'TikTok' },
    { value: 'discord', label: 'Discord' },
    { value: 'github', label: 'GitHub' },
    { value: 'website', label: 'Website' },
];

interface SocialModalProps {
    isOpen: boolean;
    onClose: () => void;
    socialLinks: SocialLink[];
    onSave: (links: SocialLink[]) => Promise<void>;
}

export function SocialModal({ isOpen, onClose, socialLinks, onSave }: SocialModalProps) {
    const t = useTranslations('StorefrontSettings.socialModal');
    const [tempSocialLinks, setTempSocialLinks] = useState<Record<string, string>>({});

    useEffect(() => {
        if (isOpen) {
            const mapping: Record<string, string> = {};
            socialLinks.forEach(s => {
                mapping[s.platform] = s.url;
            });
            setTempSocialLinks(mapping);
        }
    }, [isOpen, socialLinks]);

    const handleSave = async () => {
        const next = Object.entries(tempSocialLinks)
            .filter(([_, url]) => !!url)
            .map(([platform, url]) => ({ platform, url }));
        await onSave(next);
        onClose();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-zinc-950/90 backdrop-blur-sm"
                    onClick={onClose}
                >
                    <motion.div
                        initial={{ scale: 0.95, opacity: 0, y: 10 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.95, opacity: 0, y: 10 }}
                        className="w-full max-w-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-2xl space-y-6"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="space-y-1">
                            <h3 className="text-lg  text-zinc-900 dark:text-zinc-200 tracking-tight">{t('title')}</h3>
                            <p className="text-zinc-600 dark:text-zinc-400">{t('subtitle')}</p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                            {SocialPlatforms.map(platform => (
                                <div key={platform.value} className="space-y-1.5">
                                    <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
                                        <div className="p-1.5 rounded bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300">
                                            <SocialIcon platform={platform.value} className="w-4 h-4" />
                                        </div>
                                        <span className="">{platform.label}</span>
                                    </div>
                                    <input
                                        type="url"
                                        placeholder={`https://${platform.value}.com/...`}
                                        value={tempSocialLinks[platform.value] || ''}
                                        onChange={(e) => setTempSocialLinks({ ...tempSocialLinks, [platform.value]: e.target.value })}
                                        className="w-full bg-transparent border border-zinc-200 dark:border-zinc-800 rounded px-3 py-2 text-zinc-900 dark:text-zinc-200 placeholder:text-zinc-300 dark:placeholder:text-zinc-800 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-700 transition-all"
                                    />
                                </div>
                            ))}
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-200 dark:border-zinc-800/50">
                            <button
                                onClick={onClose}
                                className="px-4 py-2  text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 transition-all "
                            >
                                {t('cancel')}
                            </button>
                            <button
                                onClick={handleSave}
                                className="px-6 py-2 bg-zinc-900 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-950 rounded-md  hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-all active:scale-95 shadow-lg "
                            >
                                {t('save')}
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

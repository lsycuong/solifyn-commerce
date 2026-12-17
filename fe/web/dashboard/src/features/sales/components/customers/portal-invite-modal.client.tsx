"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Share2, X, Copy, ExternalLink } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useLocale } from "next-intl";

interface PortalInviteModalProps {
    isOpen: boolean;
    onClose: () => void;
    customerId: string;
    customerName: string;
    t: any;
}

export function PortalInviteModal({ isOpen, onClose, customerId, customerName, t }: PortalInviteModalProps) {
    const locale = useLocale();
    const [loading, setLoading] = useState(false);
    const [portalLink, setPortalLink] = useState("");

    useEffect(() => {
        if (isOpen && customerId) {
            generatePortalLink();
        } else {
            setPortalLink("");
        }
    }, [isOpen, customerId]);

    const generatePortalLink = async () => {
        setLoading(true);
        try {
            const res = await apiFetch(`/customers/${customerId}/share`, {
                method: 'POST'
            });
            const getCookie = (name: string) => {
                if (typeof document === 'undefined') return undefined;
                const value = `; ${document.cookie}`;
                const parts = value.split(`; ${name}=`);
                if (parts.length === 2) return parts.pop()?.split(';').shift();
                return localStorage.getItem(name) || undefined;
            };
            const isLive = getCookie('solifyn_is_live') !== 'false';
            const baseUrl = window.location.origin;
            const linkPath = isLive ? 'customer-portal' : 'customer-portal/test';
            const fullLink = `${baseUrl}/${locale}/${linkPath}/${res.token}`;
            setPortalLink(fullLink);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative w-full max-w-lg bg-white dark:bg-black rounded-xl border border-zinc-200 dark:border-white/10 shadow-2xl overflow-hidden"
                    >
                        <div className="px-3 py-2 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-200/5 flex items-center justify-center text-zinc-600 dark:text-zinc-300">
                                    <Share2 className="w-4 h-4" />
                                </div>
                                <h3 className="text-[17px]  text-zinc-950 dark:text-zinc-200">
                                    {t('details.invitePortal', { name: customerName || t('details.anonymous') })}
                                </h3>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-200/5 text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200 transition-all"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="p-4 space-y-8">
                            <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed">
                                {t('details.portalInviteDesc')}
                            </p>

                            <div className="space-y-4">
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <p className=" text-zinc-900 dark:text-zinc-200">{t('details.dynamicLink')}</p>
                                    </div>

                                    <div className="relative group">
                                        {loading ? (
                                            <div className="w-full h-[46px] rounded-xl bg-zinc-50 dark:bg-zinc-200/[0.02] border border-zinc-200 dark:border-white/10 flex items-center px-4 animate-pulse">
                                                <div className="w-4 h-4 bg-zinc-200 dark:bg-zinc-200/10 rounded-full mr-3" />
                                                <div className="h-4 w-32 bg-zinc-200 dark:bg-zinc-200/10 rounded" />
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-2">
                                                <div className="flex-1 px-3 py-2 rounded-md bg-zinc-50 dark:bg-zinc-200/[0.02] border border-zinc-200 dark:border-white/10  text-zinc-600 dark:text-zinc-300 truncate leading-relaxed">
                                                    {portalLink}
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => copyToClipboard(portalLink)}
                                                        className="p-2.5 rounded-md bg-zinc-100 dark:bg-zinc-200/5 hover:bg-zinc-200 dark:hover:bg-white/10 transition-all text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-200 "
                                                        title={t('details.copyToClipboard')}
                                                    >
                                                        <Copy className="w-4 h-4" />
                                                    </button>
                                                    <a
                                                        href={portalLink}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="p-2.5 rounded-md bg-zinc-100 dark:bg-zinc-200/5 hover:bg-zinc-200 dark:hover:bg-white/10 transition-all text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-200 "
                                                        title={t('details.openPortal')}
                                                    >
                                                        <ExternalLink className="w-4 h-4" />
                                                    </a>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <p className="text-zinc-400 leading-relaxed pl-1">
                                        {t('details.dynamicLinkDesc')}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}

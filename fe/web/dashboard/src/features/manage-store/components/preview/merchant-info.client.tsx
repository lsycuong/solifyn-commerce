"use client";

import { useRef } from "react";
import { Camera, RefreshCw, Moon, Sun, Plus } from "lucide-react";
import { SocialLink } from "@/features/manage-store/types";
import { SocialIcon } from "@/features/manage-store/components/shared/social-icon";
import { useTranslations } from "next-intl";

interface MerchantInfoProps {
    name: string;
    bio: string;
    avatarUrl: string;
    socialLinks: SocialLink[];
    theme: string | undefined;
    mounted: boolean;
    uploading: boolean;
    onAvatarUpload: (file: File) => Promise<void>;
    onThemeToggle: () => void;
    onNameChange: (name: string) => void;
    onBioChange: (bio: string) => void;
    onAddSocials: () => void;
}

export function MerchantInfo({
    name,
    bio,
    avatarUrl,
    socialLinks,
    theme,
    mounted,
    uploading,
    onAvatarUpload,
    onThemeToggle,
    onNameChange,
    onBioChange,
    onAddSocials
}: MerchantInfoProps) {
    const t = useTranslations('StorefrontSettings');
    const avatarInputRef = useRef<HTMLInputElement>(null);

    return (
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 pb-8 w-full">
            <input
                type="file"
                ref={avatarInputRef}
                className="hidden"
                accept="image/*"
                onChange={(e) => e.target.files?.[0] && onAvatarUpload(e.target.files[0])}
            />

            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 flex-1 w-full">
                <div
                    className="w-24 h-24 rounded-2xl overflow-hidden border-1 border-white dark:border-zinc-950 bg-zinc-100 dark:bg-zinc-900 shadow-2xl p-1 bg-gradient-to-br from-zinc-200 to-zinc-300 dark:from-zinc-700 dark:to-zinc-900 group relative cursor-pointer"
                    onClick={() => avatarInputRef.current?.click()}
                >
                    <img
                        src={avatarUrl}
                        className="w-full h-full object-cover rounded-xl group-hover:opacity-50 transition-opacity"
                        alt="Avatar"
                    />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Camera className="w-5 h-5 text-zinc-200" />
                    </div>
                    {uploading && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                            <RefreshCw className="w-5 h-5 text-zinc-200 animate-spin" />
                        </div>
                    )}
                </div>

                <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center justify-between w-full">
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => onNameChange(e.target.value)}
                            className="text-xl  tracking-tight text-zinc-900 dark:text-zinc-200 bg-transparent border-none focus:ring-0 p-0 hover:bg-black/5 dark:hover:bg-white/5 rounded px-1 w-full transition-all"
                            placeholder={t('placeholders.storeName')}
                        />

                        {/* Theme Toggle Button - Mobile Only */}
                        <div className="flex items-center sm:hidden">
                            <button
                                onClick={onThemeToggle}
                                className="group p-2 cursor-pointer text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 bg-zinc-100 dark:bg-zinc-200/[0.05] hover:bg-zinc-100 dark:hover:bg-white/[0.06] rounded-md transition-all border border-transparent hover:border-zinc-300 dark:hover:border-white/10 active:scale-95"
                            >
                                {mounted && theme === "dark" ? (
                                    <Sun className="w-4.5 h-4.5 transition-transform duration-500 group-hover:rotate-[360deg]" />
                                ) : (
                                    <Moon className="w-4.5 h-4.5 transition-transform duration-1000 group-hover:rotate-[360deg]" />
                                )}
                            </button>
                        </div>
                    </div>

                    <input
                        type="text"
                        value={bio}
                        onChange={(e) => onBioChange(e.target.value)}
                        className="text-zinc-605 dark:text-zinc-400 font-light leading-relaxed bg-transparent border-none focus:ring-0 p-0 hover:bg-black/5 dark:hover:bg-white/5 rounded px-1 w-full transition-all"
                        placeholder={t('placeholders.storeBio')}
                    />

                    {/* Social Links row */}
                    <div className="flex flex-wrap items-center gap-2 pt-2">
                        {socialLinks.map((link, idx) => (
                            <div key={idx} className="flex items-center gap-1.5 px-2 py-1 rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all cursor-pointer group">
                                <SocialIcon platform={link.platform} />
                                <span className="  er opacity-70 group-hover:opacity-100 transition-opacity">
                                    {link.platform}
                                </span>
                            </div>
                        ))}
                        <button
                            onClick={onAddSocials}
                            className="flex items-center gap-1.5 px-2.5 py-1 rounded border border-zinc-200 dark:border-zinc-800 border-dashed hover:border-zinc-900 dark:hover:border-emerald-500/50 hover:bg-zinc-100 dark:hover:bg-emerald-500/5 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-emerald-500 transition-all group"
                        >
                            <Plus className="w-4 h-4 transition-transform" />
                            <span className=" ">{t('addSocials')}</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Theme Toggle Button - Tablet & Desktop */}
            <div className="hidden sm:flex items-center pb-2">
                <button
                    onClick={onThemeToggle}
                    className="group p-2 cursor-pointer text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 bg-zinc-100 dark:bg-zinc-200/[0.05] hover:bg-zinc-100 dark:hover:bg-white/[0.06] rounded-md transition-all border border-transparent hover:border-zinc-300 dark:hover:border-white/10 active:scale-95"
                >
                    {mounted && theme === "dark" ? (
                        <Sun className="w-4.5 h-4.5 transition-transform duration-500 group-hover:rotate-[360deg]" />
                    ) : (
                        <Moon className="w-4.5 h-4.5 transition-transform duration-1000 group-hover:rotate-[360deg]" />
                    )}
                </button>
            </div>
        </div>
    );
}

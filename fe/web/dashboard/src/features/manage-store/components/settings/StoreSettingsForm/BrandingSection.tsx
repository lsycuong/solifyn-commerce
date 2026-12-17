"use client";

import { Globe, UploadCloud, Plus, RefreshCw } from "lucide-react";
import { useUser } from "@/context/UserContext";

interface BrandingSectionProps {
    t: any;
    settings: any;
    setSettings: (settings: any) => void;
    logoInputRef: React.RefObject<HTMLInputElement | null>;
    uploadingField: string | null;
    handleUpload: (e: React.ChangeEvent<HTMLInputElement>, field: "faviconUrl" | "seoImage" | "logoUrl") => Promise<void>;
}

export function BrandingSection({
    t,
    settings,
    setSettings,
    logoInputRef,
    uploadingField,
    handleUpload
}: BrandingSectionProps) {
    const { isLive } = useUser();
    return (
        <div className="space-y-6">
            <div className="space-y-1">
                <h3 className=" text-zinc-900 dark:text-zinc-200">{t('sections.branding')}</h3>
                <p className="text-zinc-600 dark:text-zinc-400 ">{t('fields.storeNameHint')}</p>
            </div>

            <div className="space-y-6">
                {/* Logo Upload */}
                <div className="space-y-3">
                    <label className=" text-zinc-600 dark:text-zinc-300">{t('fields.storeLogo') || "Store Logo"}</label>
                    <div className="flex items-center mt-3 gap-6">
                        <div
                            onClick={() => logoInputRef.current?.click()}
                            className="w-16 h-16 rounded-xl border border-zinc-300 dark:border-white/10 flex items-center justify-center overflow-hidden relative group cursor-pointer"
                        >
                            {settings.logoUrl ? (
                                <img src={settings.logoUrl} alt="Store Logo" className="w-full h-full object-cover" />
                            ) : (
                                <UploadCloud className="w-6 h-6 text-zinc-400" />
                            )}
                            {uploadingField === "logoUrl" && (
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-sm">
                                    <RefreshCw className="w-4 h-4 text-zinc-200 animate-spin" />
                                </div>
                            )}
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <Plus className="w-5 h-5 text-zinc-200" />
                            </div>
                        </div>
                        <div className="flex flex-col gap-1">
                            <button
                                onClick={() => logoInputRef.current?.click()}
                                className="text-zinc-900 dark:text-zinc-200  hover:underline text-left"
                            >
                                {t('fields.uploadLogo') || "Upload Logo"}
                            </button>
                            <p className="text-zinc-400 ">PNG, JPG up to 5MB</p>
                        </div>
                        <input ref={logoInputRef} type="file" className="hidden" accept="image/*" onChange={e => handleUpload(e, "logoUrl")} />
                    </div>
                </div>

                {/* Store URL */}
                <div className="space-y-3">
                    <label className=" text-zinc-600 dark:text-zinc-300">{t('fields.storeUrl')}</label>
                    <div className="flex items-center">
                        <input
                            type="text"
                            value={settings.subdomain}
                            onChange={e => setSettings({ ...settings, subdomain: e.target.value })}
                            placeholder={t('placeholders.subdomain')}
                            className="flex-1 mt-3 px-4 py-2 bg-transparent border border-r-0 border-zinc-300 dark:border-white/[0.08] rounded-l-xl dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-500/20 text-right "
                        />
                        <div className="px-4 py-2 mt-3 bg-zinc-50 dark:bg-zinc-200/5 border border-zinc-300 dark:border-white/10 rounded-r-xl text-zinc-600 dark:text-zinc-300 whitespace-nowrap ">
                            {isLive ? ".solifyn.store" : ".test.solifyn.store"}
                        </div>
                    </div>
                    <p className="text-zinc-400 leading-relaxed">{t('fields.storeUrlHint')}</p>
                </div>
            </div>
        </div>
    );
}

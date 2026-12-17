"use client";

import { Image as ImageIcon, UploadCloud, RefreshCw, Plus } from "lucide-react";

interface AssetsSectionProps {
    t: any;
    settings: any;
    faviconInputRef: React.RefObject<HTMLInputElement | null>;
    bannerInputRef: React.RefObject<HTMLInputElement | null>;
    uploadingField: string | null;
    handleUpload: (e: React.ChangeEvent<HTMLInputElement>, field: "faviconUrl" | "seoImage" | "logoUrl") => Promise<void>;
}

export function AssetsSection({
    t,
    settings,
    faviconInputRef,
    bannerInputRef,
    uploadingField,
    handleUpload
}: AssetsSectionProps) {
    return (
        <div className="space-y-6">
            <div className="space-y-1">
                <h3 className=" text-zinc-900 dark:text-zinc-200">
                    {t('fields.metaImage')} & {t('fields.favicon')}
                </h3>
                <p className="text-zinc-600 dark:text-zinc-400 ">{t('sections.assetsSubtitle')}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                {/* Favicon */}
                <div className="space-y-4">
                    <label className=" text-zinc-600 dark:text-zinc-300">{t('fields.favicon')}</label>
                    <div className="flex mt-3 items-center gap-6">
                        <div
                            onClick={() => faviconInputRef.current?.click()}
                            className="w-16 h-16 rounded-xl border border-zinc-300 dark:border-white/10 flex items-center justify-center shrink-0 overflow-hidden relative group cursor-pointer"
                        >
                            {settings.faviconUrl ? (
                                <img src={settings.faviconUrl} alt="Favicon" className="w-8 h-8 object-contain" />
                            ) : (
                                <UploadCloud className="w-6 h-6 text-zinc-400" />
                            )}
                            {uploadingField === "faviconUrl" && (
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-sm">
                                    <RefreshCw className="w-4 h-4 text-zinc-200 animate-spin" />
                                </div>
                            )}
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <Plus className="w-5 h-5 text-zinc-200" />
                            </div>
                        </div>
                        <div className="flex-1 space-y-1.5">
                            <button
                                onClick={() => faviconInputRef.current?.click()}
                                className="text-zinc-900 dark:text-zinc-200  hover:underline text-left"
                            >
                                {t('fields.uploadFavicon') || "Upload Favicon"}
                            </button>
                            <p className="text-zinc-400  leading-relaxed">ICO, PNG or SVG. 32x32 recommended.</p>
                            <input ref={faviconInputRef} type="file" className="hidden" accept="image/x-icon,image/png,image/svg+xml" onChange={e => handleUpload(e, "faviconUrl")} />
                        </div>
                    </div>
                </div>

                {/* Social Banner */}
                <div className="space-y-4">
                    <label className=" text-zinc-600 dark:text-zinc-300">{t('fields.metaImage')}</label>
                    <div className="flex flex-col mt-3 gap-3">
                        <div
                            onClick={() => bannerInputRef.current?.click()}
                            className="h-28 rounded-xl border border-zinc-300 dark:border-white/10 flex items-center justify-center overflow-hidden relative group cursor-pointer"
                        >
                            {settings.seoImage ? (
                                <img src={settings.seoImage} alt="SEO Banner" className="w-full h-full object-cover" />
                            ) : (
                                <div className="flex flex-col items-center gap-1.5">
                                    <UploadCloud className="w-6 h-6 text-zinc-400" />
                                    <p className="text-zinc-400">{t('fields.uploadBanner')}</p>
                                </div>
                            )}
                            {uploadingField === "seoImage" && (
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-sm">
                                    <RefreshCw className="w-6 h-6 text-zinc-200 animate-spin" />
                                </div>
                            )}
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <p className="text-zinc-200 flex items-center gap-2">
                                    <Plus className="w-4 h-4" /> {t('fields.changeImage')}
                                </p>
                            </div>
                        </div>
                        <input ref={bannerInputRef} type="file" className="hidden" accept="image/*" onChange={e => handleUpload(e, "seoImage")} />
                        <p className="text-zinc-400  leading-relaxed">1200x630px recommended for social previews.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

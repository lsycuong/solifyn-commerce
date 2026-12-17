"use client";

import { useRef, useState } from "react";
import { Camera, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";

interface BannerSectionProps {
    bannerUrl: string;
    onUpload: (file: File) => Promise<void>;
    uploading: boolean;
}

export function BannerSection({ bannerUrl, onUpload, uploading }: BannerSectionProps) {
    const t = useTranslations('StorefrontSettings');
    const bannerInputRef = useRef<HTMLInputElement>(null);

    const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        await onUpload(file);
    };

    return (
        <div
            className="w-full h-64 md:h-100 relative bg-zinc-100 dark:bg-zinc-900 overflow-hidden group cursor-pointer"
            onClick={() => bannerInputRef.current?.click()}
        >
            <input
                type="file"
                ref={bannerInputRef}
                className="hidden"
                accept="image/*"
                onChange={onFileChange}
            />
            <img
                src={bannerUrl}
                alt="Banner"
                className="w-full h-full object-cover transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-white dark:from-zinc-950 via-transparent to-transparent" />

            <div className="absolute inset-0 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-all bg-black/40 backdrop-blur-[2px]">
                <Camera className="w-8 h-8 text-zinc-200/50 mb-2" />
                <span className=" text-zinc-200 ">{t('changeBanner')}</span>
            </div>

            {uploading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-md">
                    <RefreshCw className="w-8 h-8 text-zinc-200 animate-spin" />
                </div>
            )}
        </div>
    );
}

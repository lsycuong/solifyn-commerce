"use client";

import React, { useState } from "react";
import {
    Store, ChevronUp, ChevronDown, HelpCircle,
    Trash2, RefreshCw, Check
} from "lucide-react";
import { CopyButton } from "@/components/ui/CopyButton";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslations } from "next-intl";
import { Tooltip } from "@/components/ui/Tooltip";
import { apiFetch, getActiveSession } from "@/lib/api";
import { Brand } from "../../types";

interface BrandCardProps {
    brand: Brand;
    isExpanded: boolean;
    onToggleExpand: () => void;
    onBrandSaved: () => Promise<void>;
}

export default function BrandCard({
    brand,
    isExpanded,
    onToggleExpand,
    onBrandSaved,
}: BrandCardProps) {
    const t = useTranslations("BusinessSettings");

    const [form, setForm] = useState({
        name: brand.name || "",
        supportEmail: brand.supportEmail || "",
        websiteUrl: brand.websiteUrl || "",
        statementDescriptor: brand.statementDescriptor || "",
        logoUrl: brand.logoUrl || "",
    });

    const [uploadingLogo, setUploadingLogo] = useState(false);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSaveBrand = async () => {
        setSaving(true);
        setError(null);
        try {
            await apiFetch(`/user/brand/${brand.id}`, {
                method: "PATCH",
                body: JSON.stringify(form),
            });

            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
            await onBrandSaved();
        } catch (err: unknown) {
            console.error(err);
            const msg = err instanceof Error ? err.message : t("messages.saveError");
            setError(msg);
        } finally {
            setSaving(false);
        }
    };

    const handleBrandLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            setError(t("messages.fileSizeError"));
            return;
        }

        setUploadingLogo(true);
        setError(null);

        const formData = new FormData();
        formData.append("file", file);

        try {
            const { apiUrl, token } = getActiveSession();

            const res = await fetch(`${apiUrl}/upload`, {
                method: "POST",
                headers: token ? { Authorization: `Bearer ${token}` } : {},
                body: formData,
            });

            if (!res.ok) throw new Error(t("messages.uploadFailed"));
            const data = await res.json();

            const relativeUrl = data.url.startsWith("/") ? data.url : `/${data.url}`;
            const finalUrl = data.url.startsWith("http") ? data.url : `${apiUrl}${relativeUrl}`;

            setForm((prev) => ({ ...prev, logoUrl: finalUrl }));
        } catch (uploadErr: unknown) {
            console.error(uploadErr);
            const msg = uploadErr instanceof Error ? uploadErr.message : t("messages.uploadError");
            setError(msg);
        } finally {
            setUploadingLogo(false);
        }
    };

    const handleRemoveBrandLogo = () => {
        setForm((prev) => ({ ...prev, logoUrl: "" }));
    };

    return (
        <div className="border border-zinc-200 dark:border-white/10 rounded-xl overflow-hidden">
            {/* Collapsed Header */}
            <div
                onClick={onToggleExpand}
                className="px-6 py-4 flex items-center justify-between cursor-pointer hover:bg-zinc-50 dark:hover:bg-white/[0.02] transition-all select-none"
            >
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg overflow-hidden flex items-center justify-center">
                        {form.logoUrl ? (
                            <img src={form.logoUrl} alt={form.name} className="w-full h-full object-cover" />
                        ) : (
                            <Store className="w-6 h-6 text-zinc-400" />
                        )}
                    </div>
                    <span className="text-zinc-900 dark:text-zinc-50">{form.name || t("brands.untitled")}</span>
                </div>
                <div className="flex items-center gap-3">
                    {brand.isPrimary && (
                        <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded-md">
                            {t("brands.primary")}
                        </span>
                    )}
                    {isExpanded ? (
                        <ChevronUp className="w-5 h-5 text-zinc-400" />
                    ) : (
                        <ChevronDown className="w-5 h-5 text-zinc-400" />
                    )}
                </div>
            </div>

            {/* Expanded Content */}
            <AnimatePresence initial={false}>
                {isExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: "easeInOut" }}
                        className="overflow-hidden border-t border-zinc-200 dark:border-white/10"
                    >
                        <div className="p-6 space-y-6">
                            {error && (
                                <div className="p-3 bg-red-500/10 text-red-500 border border-red-500/20 rounded-lg ">
                                    {error}
                                </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Brand Name */}
                                <div className="space-y-2">
                                    <label className="text-zinc-600 dark:text-zinc-300 flex items-center gap-1">
                                        {t("brands.fields.name")}
                                    </label>
                                    <input
                                        type="text"
                                        value={form.name}
                                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                                        className="w-full px-3 py-2 bg-transparent border border-zinc-200 dark:border-white/10 rounded-lg outline-none focus:ring-2 focus:ring-zinc-500/20 text-zinc-900 dark:text-zinc-200"
                                    />
                                    <p className="text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">{t("brands.fields.nameDesc")}</p>
                                </div>

                                {/* Support Email */}
                                <div className="space-y-2">
                                    <label className="text-zinc-600 dark:text-zinc-300 flex items-center gap-1">
                                        {t("brands.fields.supportEmail")}
                                    </label>
                                    <input
                                        type="email"
                                        value={form.supportEmail}
                                        onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
                                        placeholder="John@gmail.com"
                                        className="w-full px-3 py-2 bg-transparent border border-zinc-200 dark:border-white/10 rounded-lg outline-none focus:ring-2 focus:ring-zinc-500/20 text-zinc-900 dark:text-zinc-200"
                                    />
                                    <p className="text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">{t("brands.fields.supportEmailDesc")}</p>
                                </div>

                                {/* Brand URL / Social URL */}
                                <div>
                                    <label className="text-zinc-600 dark:text-zinc-300 flex items-center gap-1">
                                        {t("brands.fields.websiteUrl")}
                                    </label>
                                    <input
                                        type="text"
                                        value={form.websiteUrl}
                                        onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
                                        className="w-full px-3 py-2 mt-2 bg-transparent border border-zinc-200 dark:border-white/10 rounded-lg outline-none focus:ring-2 focus:ring-zinc-500/20 text-zinc-900 dark:text-zinc-200"
                                        placeholder={t("brands.placeholders.websiteUrl")}
                                    />
                                </div>

                                {/* Statement Descriptor */}
                                <div>
                                    <label className="text-zinc-600 dark:text-zinc-300 flex items-center gap-1.5">
                                        {t("brands.fields.statementDescriptor")}
                                        <Tooltip content={t("brands.fields.statementDescriptorTooltip")}>
                                            <HelpCircle className="w-3.5 h-3.5 text-zinc-400 cursor-help" />
                                        </Tooltip>
                                    </label>
                                    <div className="flex">
                                        <input
                                            type="text"
                                            value={form.statementDescriptor}
                                            onChange={(e) => {
                                                const val = e.target.value
                                                    .replace(/[^a-zA-Z]/g, "")
                                                    .substring(0, 14)
                                                    .toUpperCase();
                                                setForm({ ...form, statementDescriptor: val });
                                            }}
                                            className="flex-1 px-3 mt-2 py-2 bg-transparent border border-zinc-200 dark:border-white/10 rounded-lg outline-none focus:ring-2 focus:ring-zinc-500/20 placeholder:opacity-35 text-zinc-600 dark:text-zinc-300"
                                            placeholder={t("brands.placeholders.statementDescriptor")}
                                        />
                                    </div>
                                </div>

                                {/* Brand ID */}
                                <div className="md:col-span-2 space-y-2">
                                    <label className="text-zinc-600 dark:text-zinc-300">{t("brands.fields.id")}</label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            value={brand.id}
                                            readOnly
                                            className="w-full mt-2 pl-3 pr-10 py-2.5 border border-zinc-200 dark:border-white/10 rounded-lg text-zinc-600 dark:text-zinc-300 outline-none select-all"
                                        />
                                        <CopyButton 
                                            value={brand.id} 
                                            className="!opacity-100 absolute right-2 top-4/7 -translate-y-1/2" 
                                        />
                                    </div>
                                </div>

                                {/* Brand Logo Upload Area */}
                                <div className="md:col-span-2 space-y-2">
                                    <label className="text-zinc-600 dark:text-zinc-300">{t("brands.fields.logo")}</label>
                                    <div
                                        onClick={() => document.getElementById(`logo-upload-${brand.id}`)?.click()}
                                        className="border mt-2 border-zinc-200 dark:border-white/10 rounded-xl p-4 flex items-center justify-between bg-white dark:bg-zinc-950/20 cursor-pointer"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="w-16 h-16 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 overflow-hidden flex items-center justify-center relative group/logo">
                                                {uploadingLogo ? (
                                                    <RefreshCw className="w-5 h-5 animate-spin text-zinc-400" />
                                                ) : form.logoUrl ? (
                                                    <img src={form.logoUrl} alt="logo" className="w-full h-full object-cover" />
                                                ) : (
                                                    <Store className="w-6 h-6 text-zinc-400" />
                                                )}
                                            </div>
                                            <div className="space-y-1">
                                                <span
                                                    onClick={() => document.getElementById(`logo-upload-${brand.id}`)?.click()}
                                                    className="text-zinc-900 dark:text-zinc-50 cursor-pointer hover:underline"
                                                >
                                                    {t("brands.fields.currentImage")}
                                                </span>
                                                <p className="text-xs text-zinc-400">{t("brands.fields.logoHint")}</p>
                                                <input
                                                    type="file"
                                                    id={`logo-upload-${brand.id}`}
                                                    className="hidden"
                                                    accept="image/*"
                                                    onChange={handleBrandLogoUpload}
                                                />
                                            </div>
                                        </div>
                                        {form.logoUrl && (
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleRemoveBrandLogo();
                                                }}
                                                className="p-2 border border-zinc-200 dark:border-white/10 rounded-lg hover:bg-red-500/10 hover:text-red-500 transition-all text-zinc-400"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Save Button inside expanded view */}
                            <div className="flex justify-end pt-2">
                                <button
                                    type="button"
                                    onClick={handleSaveBrand}
                                    disabled={saving}
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-950 dark:bg-zinc-50 hover:bg-zinc-900 dark:hover:bg-zinc-200 text-zinc-50 dark:text-zinc-950 rounded-lg transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {saving ? (
                                        <>
                                            <RefreshCw className="w-4 h-4 animate-spin" />
                                            {t("brands.actions.saving") || "Saving..."}
                                        </>
                                    ) : saved ? (
                                        <>
                                            <Check className="w-4 h-4" />
                                            {t("brands.actions.saved")}
                                        </>
                                    ) : (
                                        t("brands.actions.saveChanges")
                                    )}
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
